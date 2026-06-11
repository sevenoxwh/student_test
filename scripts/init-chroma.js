/**
 * 宿小管 AI - ChromaDB 向量知识库初始化脚本
 * 运行方式: node scripts/init-chroma.js
 *
 * 功能:
 * 1. 读取 knowledge-base/ 下的 Markdown 制度文档
 * 2. 按语义进行文本切片 (Chunking)
 * 3. 生成 Embedding 向量（默认使用 Mock 向量用于演示，可替换为真实模型）
 * 4. 导入到本地 ChromaDB (默认 http://localhost:8000)
 * 5. 若 ChromaDB 服务未启动，自动导出 JSON fallback 文件供后续使用
 *
 * 依赖（可选）:
 *   npm install chromadb
 * 启动 ChromaDB 服务:
 *   docker run -d -p 8000:8000 chromadb/chroma:latest
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KB_DIR = path.join(__dirname, '..', 'knowledge-base');
const MOCK_OUTPUT = path.join(__dirname, 'chroma-mock.json');

// ==========================
// 1. 文本切片器 (简易版，按段落+字数重叠切分)
// ==========================
function splitText(text, chunkSize = 400, overlap = 80) {
  const separators = ['\n## ', '\n### ', '\n\n', '\n', '。', '；', '！', '？', ' '];
  const chunks = [];
  let current = '';

  // 先按自然段落粗分
  const paragraphs = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);

  for (const para of paragraphs) {
    if ((current + '\n' + para).length <= chunkSize) {
      current = current ? current + '\n' + para : para;
    } else {
      if (current) chunks.push(current);
      // 如果单个段落超过 chunkSize，需要进一步切分
      if (para.length > chunkSize) {
        let start = 0;
        while (start < para.length) {
          let end = start + chunkSize;
          if (end < para.length) {
            // 寻找最近的分隔符回退
            let found = false;
            for (const sep of separators) {
              const idx = para.lastIndexOf(sep, end);
              if (idx > start + chunkSize / 2) {
                end = idx + sep.length;
                found = true;
                break;
              }
            }
            if (!found) end = start + chunkSize;
          }
          chunks.push(para.slice(start, end).trim());
          start = end - overlap;
          if (start < 0) start = 0;
        }
        current = '';
      } else {
        current = para;
      }
    }
  }
  if (current) chunks.push(current);

  // 去重并过滤过短片段
  return chunks.filter((c, i, arr) => c.length > 30 && arr.indexOf(c) === i);
}

// ==========================
// 2. Mock Embedding 生成器 (384维)
//    用于演示环境，实际生产环境请替换为真实模型 (如 Ollama/通义千问 Embedding API)
// ==========================
function mockEmbedding(text, dim = 384) {
  // 基于文本内容的确定性哈希生成伪随机向量，保证相同文本得到相同向量
  const hash = crypto.createHash('sha256').update(text).digest('hex');
  const vec = [];
  for (let i = 0; i < dim; i++) {
    const byte = parseInt(hash.substr((i * 2) % hash.length, 2), 16);
    vec.push((byte / 255) * 2 - 1); // 归一化到 [-1, 1]
  }
  // L2 归一化
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
  return vec.map(v => v / (norm || 1));
}

// ==========================
// 3. 主流程
// ==========================
async function main() {
  console.log('=== 宿小管 AI 知识库向量初始化 ===\n');

  // 读取知识库文档
  const files = fs.readdirSync(KB_DIR).filter(f => f.endsWith('.md'));
  if (files.length === 0) {
    console.error('未找到知识库文档，请确认 knowledge-base/ 目录存在 .md 文件');
    process.exit(1);
  }

  console.log(`发现 ${files.length} 个知识库文档:`);
  files.forEach(f => console.log(`  - ${f}`));
  console.log();

  // 切片
  const allChunks = [];
  files.forEach(filename => {
    const content = fs.readFileSync(path.join(KB_DIR, filename), 'utf-8');
    const chunks = splitText(content, 400, 80);
    chunks.forEach((chunk, idx) => {
      allChunks.push({
        id: `${path.basename(filename, '.md')}_${idx}`,
        text: chunk,
        source: filename,
        chunkIndex: idx
      });
    });
    console.log(`  [${filename}] 切片完成: ${chunks.length} 段`);
  });

  console.log(`\n总计切片: ${allChunks.length} 段\n`);

  // 生成 Embedding
  console.log('正在生成 Embedding 向量 (Mock 模式)...');
  const embeddings = allChunks.map(c => mockEmbedding(c.text));
  console.log(`Embedding 生成完成: ${embeddings.length} 条, 维度 ${embeddings[0].length}\n`);

  // 尝试连接 ChromaDB
  let chromaClient = null;
  try {
    const { ChromaClient } = require('chromadb');
    chromaClient = new ChromaClient({ path: 'http://localhost:8000' });
    await chromaClient.heartbeat();
    console.log('ChromaDB 服务连接成功 (http://localhost:8000)\n');
  } catch (err) {
    console.log('ChromaDB 服务未检测到，进入 Fallback JSON 导出模式\n');
    console.log('提示: 如需使用真实 ChromaDB，请执行:');
    console.log('  docker run -d -p 8000:8000 chromadb/chroma:latest\n');
  }

  if (chromaClient) {
    // 导入到 ChromaDB
    const collectionName = 'dorm_regulations';
    try {
      await chromaClient.deleteCollection({ name: collectionName });
      console.log(`已清空旧 Collection: ${collectionName}`);
    } catch (e) { /* ignore */ }

    const collection = await chromaClient.createCollection({
      name: collectionName,
      metadata: { description: '高校宿舍管理制度知识库' }
    });

    // 批量导入 (ChromaDB JS SDK 限制，分批导入)
    const BATCH_SIZE = 100;
    for (let i = 0; i < allChunks.length; i += BATCH_SIZE) {
      const batch = allChunks.slice(i, i + BATCH_SIZE);
      await collection.add({
        ids: batch.map(c => c.id),
        documents: batch.map(c => c.text),
        embeddings: embeddings.slice(i, i + BATCH_SIZE),
        metadatas: batch.map(c => ({ source: c.source, chunkIndex: c.chunkIndex }))
      });
      console.log(`  导入进度: ${Math.min(i + BATCH_SIZE, allChunks.length)} / ${allChunks.length}`);
    }

    console.log(`\n✅ ChromaDB 导入完成: Collection "${collectionName}"`);
    console.log(`   可使用 "npx chroma query --collection ${collectionName}" 进行检索测试\n`);
  } else {
    // Fallback: 导出 JSON
    const output = allChunks.map((c, i) => ({
      id: c.id,
      document: c.text,
      embedding: embeddings[i],
      metadata: { source: c.source, chunkIndex: c.chunkIndex }
    }));

    fs.writeFileSync(MOCK_OUTPUT, JSON.stringify(output, null, 2), 'utf-8');
    console.log(`✅ Fallback JSON 导出完成: ${MOCK_OUTPUT}`);
    console.log(`   包含 ${output.length} 条向量化切片，可在无 ChromaDB 环境下游离使用\n`);
  }

  console.log('========== 知识库初始化结束 ==========');
}

main().catch(err => {
  console.error('初始化失败:', err.message);
  process.exit(1);
});
