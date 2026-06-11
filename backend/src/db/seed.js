/**
 * 宿小管 AI - SQLite 模拟数据库初始化脚本
 * 运行方式: node backend/src/db/seed.js
 * 依赖: npm install sql.js
 *
 * 生成数据规模:
 * - 宿舍楼: 4 栋
 * - 宿舍房间: ~252 间
 * - 学生: 1000 人
 * - 维修工单: ~250 条
 * - 请假记录: ~120 条
 * - 查寝记录: ~1000 条 (单次全员查寝快照)
 * - 预置账号: 3 个
 */

const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'sqlite.db');

// 若数据库已存在则删除，确保每次运行都是全新数据
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('已删除旧数据库');
}

initSqlJs().then(SQL => {
  const db = new SQL.Database();

  // Helper: 执行查询并返回对象数组
  function queryAll(sql, params = []) {
    const stmt = db.prepare(sql);
    if (params.length > 0) {
      stmt.bind(params);
    }
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  }

  // Helper: 执行插入/更新
  function run(sql, params = []) {
    const stmt = db.prepare(sql);
    if (params.length > 0) {
      stmt.bind(params);
    }
    stmt.step();
    stmt.free();
  }

  // ============================================================
  // 1. 建表
  // ============================================================
  db.exec(`
    CREATE TABLE buildings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      floors INTEGER NOT NULL,
      rooms_per_floor INTEGER NOT NULL
    );

    CREATE TABLE rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      building_id INTEGER NOT NULL,
      floor INTEGER NOT NULL,
      room_number TEXT NOT NULL,
      capacity INTEGER NOT NULL DEFAULT 4,
      current_occupancy INTEGER NOT NULL DEFAULT 0,
      UNIQUE(building_id, room_number)
    );

    CREATE TABLE students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      gender TEXT NOT NULL,
      building_id INTEGER NOT NULL,
      floor INTEGER NOT NULL,
      room_id INTEGER NOT NULL,
      bed_id INTEGER NOT NULL,
      phone TEXT,
      major TEXT NOT NULL,
      grade INTEGER NOT NULL,
      habits TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE repair_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_number TEXT UNIQUE NOT NULL,
      student_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT '待处理',
      priority TEXT NOT NULL DEFAULT '中',
      assigned_to TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT,
      completed_at TEXT,
      rating INTEGER,
      comment TEXT
    );

    CREATE TABLE leave_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reason TEXT NOT NULL,
      destination TEXT,
      status TEXT NOT NULL DEFAULT '审批中',
      approved_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT
    );

    CREATE TABLE attendance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      building_id INTEGER NOT NULL,
      room_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT '在寝',
      check_time TEXT,
      confirmed_by TEXT,
      note TEXT,
      is_exception INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      building_id INTEGER
    );
  `);
  console.log('数据表创建完成');

  // ============================================================
  // 2. 工具函数与常量
  // ============================================================

  const surnames = '王李张刘陈杨黄赵吴周徐孙马朱胡郭何林罗高郑梁谢宋唐许韩冯邓曹彭曾肖田董潘袁蔡蒋余于杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏付方白邹孟熊秦邱江尹薛闫段雷侯龙史黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤'.split('');
  const names = '伟芳娜秀英敏静丽强磊军洋勇艳杰娟涛明超秀霞平刚桂娥美玲燕香文辉玉英鑫东雪倩志健红梅丽琴婷媛媛林琳涛涛博思嘉怡欣宇轩晨昊天瑞琪梓涵语彤逸辰奕泽子墨安然若曦诗涵锦程逸飞子轩浩宇欣怡'.split(/(?<=.)/).filter(Boolean);

  const majors = [
    '计算机科学与技术','软件工程','电子信息工程','工商管理','会计学',
    '法学','英语','机械设计制造及其自动化','土木工程','临床医学',
    '护理学','汉语言文学','数学与应用数学','物理学','化学工程与工艺',
    '视觉传达设计','环境设计','音乐学','体育教育','金融学'
  ];

  const repairTypes = ['灯具损坏','水管漏水','门锁故障','电器故障','家具损坏','网络问题','门窗损坏','其他'];
  const repairStatuses = ['待处理','处理中','已完成','已驳回'];
  const repairStatusWeights = [0.30, 0.20, 0.45, 0.05];
  const priorities = ['高','中','低'];
  const priorityWeights = [0.15, 0.60, 0.25];

  const leaveTypes = ['事假','病假','回家','实习','其他'];
  const leaveStatuses = ['审批中','已通过','已驳回'];
  const leaveStatusWeights = [0.20, 0.70, 0.10];

  const habitOptions = {
    sleep: ['早睡早起','晚睡晚起','规律作息'],
    study: ['安静自习','讨论交流','图书馆为主'],
    smoking: ['否','是'],
    ac: ['24度','26度','不开空调','随意'],
    cleanliness: ['洁癖','整洁','一般','随意']
  };

  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function randWeighted(opts, weights) {
    const r = Math.random();
    let sum = 0;
    for (let i = 0; i < opts.length; i++) {
      sum += weights[i];
      if (r <= sum) return opts[i];
    }
    return opts[opts.length - 1];
  }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function formatDate(d) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
  function formatDateTime(d) { return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }
  function randDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  function genStudentId(grade, idx) {
    const deptCode = String(randInt(1, 20)).padStart(2, '0');
    const seq = String(idx).padStart(3, '0');
    return `${grade}${deptCode}${seq}`;
  }

  function genPhone() {
    const prefixes = ['138','139','136','137','135','150','151','152','157','158','159','182','183','187','188'];
    return rand(prefixes) + String(randInt(10000000, 99999999));
  }

  function genName(gender) {
    const surname = rand(surnames);
    const name = rand(names);
    return surname + name + (Math.random() > 0.5 ? '' : rand(names));
  }

  // ============================================================
  // 3. 生成 Buildings & Rooms
  // ============================================================

  const buildingsData = [
    { name: '1号楼', type: '男生', floors: 6, rooms_per_floor: 11 },
    { name: '2号楼', type: '女生', floors: 6, rooms_per_floor: 11 },
    { name: '3号楼', type: '男生', floors: 6, rooms_per_floor: 10 },
    { name: '4号楼', type: '女生', floors: 6, rooms_per_floor: 10 },
  ];

  buildingsData.forEach(b => {
    run('INSERT INTO buildings (name, type, floors, rooms_per_floor) VALUES (?, ?, ?, ?)', [b.name, b.type, b.floors, b.rooms_per_floor]);
  });
  console.log('楼栋数据插入完成');

  const buildings = queryAll('SELECT * FROM buildings');
  const rooms = [];

  buildings.forEach(b => {
    for (let f = 1; f <= b.floors; f++) {
      for (let r = 1; r <= b.rooms_per_floor; r++) {
        const roomNum = `${f}${String(r).padStart(2,'0')}`;
        const cap = randInt(4, 6);
        run('INSERT INTO rooms (building_id, floor, room_number, capacity) VALUES (?, ?, ?, ?)', [b.id, f, roomNum, cap]);
        const allRooms = queryAll('SELECT * FROM rooms WHERE building_id = ? AND room_number = ?', [b.id, roomNum]);
        const room = allRooms[0];
        rooms.push({ ...room, type: b.type });
      }
    }
  });
  console.log(`房间数据插入完成: ${rooms.length} 间`);

  // ============================================================
  // 4. 生成 Students (1000人)
  // ============================================================

  const TOTAL_STUDENTS = 1000;
  const gradeDist = { 2022: 200, 2023: 250, 2024: 300, 2025: 250 };

  let studentIdx = 1;
  Object.entries(gradeDist).forEach(([gradeStr, count]) => {
    const grade = parseInt(gradeStr);
    for (let i = 0; i < count; i++) {
      const gender = Math.random() > 0.5 ? '男' : '女';
      const eligibleRooms = rooms.filter(r => r.type === (gender === '男' ? '男生' : '女生') && r.current_occupancy < r.capacity);
      if (eligibleRooms.length === 0) {
        console.warn('房间不足，跳过');
        continue;
      }
      const room = rand(eligibleRooms);
      room.current_occupancy++;
      run('UPDATE rooms SET current_occupancy = current_occupancy + 1 WHERE id = ?', [room.id]);

      const name = genName(gender);
      const habits = JSON.stringify({
        sleep: rand(habitOptions.sleep),
        study: rand(habitOptions.study),
        smoking: rand(habitOptions.smoking),
        ac: rand(habitOptions.ac),
        cleanliness: rand(habitOptions.cleanliness)
      });

      const studentId = genStudentId(grade, studentIdx);
      const bedId = room.current_occupancy;

      run(`INSERT INTO students (student_id, name, gender, building_id, floor, room_id, bed_id, phone, major, grade, habits, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [studentId, name, gender, room.building_id, room.floor, room.id, bedId, genPhone(), rand(majors), grade, habits, formatDate(new Date('2024-09-01'))]);

      studentIdx++;
    }
  });

  const allStudents = queryAll('SELECT * FROM students');
  console.log(`学生数据插入完成: ${allStudents.length} 人`);

  // ============================================================
  // 5. 生成 Repair Tickets (~250条)
  // ============================================================

  const TICKET_COUNT = 250;
  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  for (let i = 1; i <= TICKET_COUNT; i++) {
    const student = rand(allStudents);
    const createdAt = randDate(threeMonthsAgo, now);
    const status = randWeighted(repairStatuses, repairStatusWeights);
    const priority = randWeighted(priorities, priorityWeights);

    let updatedAt = null;
    let completedAt = null;
    let rating = null;
    let comment = null;

    if (status === '处理中' || status === '已完成' || status === '已驳回') {
      updatedAt = new Date(createdAt.getTime() + randInt(1, 72) * 60 * 60 * 1000);
    }
    if (status === '已完成') {
      completedAt = new Date(updatedAt.getTime() + randInt(1, 48) * 60 * 60 * 1000);
      rating = randInt(3, 5);
      comment = rand(['维修很快，谢谢！','师傅很专业','态度很好','问题解决很彻底','响应及时']);
    }

    const type = rand(repairTypes);
    const descriptions = {
      '灯具损坏': '宿舍灯管不亮/闪烁，需要更换',
      '水管漏水': '洗手池/卫生间水管滴水或渗水',
      '门锁故障': '门锁打不开/钥匙插不进去/锁舌卡住',
      '电器故障': '插座无电/开关失灵',
      '家具损坏': '椅子腿断裂/衣柜门掉落/床板松动',
      '网络问题': '无法连接校园网/WiFi信号弱/频繁掉线',
      '门窗损坏': '窗户关不上/纱窗破损/门合页脱落',
      '其他': '墙面脱落/天花板异响/暖气不热'
    };

    run(`INSERT INTO repair_tickets (ticket_number, student_id, type, location, description, status, priority, assigned_to, created_at, updated_at, completed_at, rating, comment)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`BX${formatDate(createdAt).replace(/-/g,'')}${String(i).padStart(3,'0')}`,
         student.id, type, `${student.room_number}室`, descriptions[type] || '需要维修',
         status, priority, status !== '待处理' ? `维修师傅${randInt(1,8)}号` : null,
         formatDateTime(createdAt), updatedAt ? formatDateTime(updatedAt) : null,
         completedAt ? formatDateTime(completedAt) : null, rating, comment]);
  }
  console.log(`工单数据插入完成: ${TICKET_COUNT} 条`);

  // ============================================================
  // 6. 生成 Leave Requests (~120条)
  // ============================================================

  const LEAVE_COUNT = 120;

  for (let i = 0; i < LEAVE_COUNT; i++) {
    const student = rand(allStudents);
    const createdAt = randDate(threeMonthsAgo, now);
    const durationDays = randInt(1, 7);
    const startDate = new Date(createdAt.getTime() + randInt(-3, 3) * 24 * 60 * 60 * 1000);
    const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const status = randWeighted(leaveStatuses, leaveStatusWeights);

    let updatedAt = null;
    let approvedBy = null;
    if (status !== '审批中') {
      updatedAt = new Date(createdAt.getTime() + randInt(2, 24) * 60 * 60 * 1000);
      approvedBy = `辅导员${randInt(1,10)}号`;
    }

    const reasons = {
      '事假': ['家中有事','参加亲戚婚礼','办理证件','考驾照','其他个人事务'],
      '病假': ['感冒发烧','肠胃炎','复查','牙齿治疗','扭伤'],
      '回家': ['周末回家','节假日返乡','家中有事','父母探望'],
      '实习': ['外出实习','面试','企业参观','社会实践'],
      '其他': ['学术交流','竞赛培训','志愿者活动']
    };
    const type = rand(leaveTypes);

    run(`INSERT INTO leave_requests (student_id, type, start_date, end_date, reason, destination, status, approved_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [student.id, type, formatDate(startDate), formatDate(endDate),
         rand(reasons[type] || ['其他']), rand(['本市','本省','外省','学校医院','未离校']),
         status, approvedBy, formatDateTime(createdAt), updatedAt ? formatDateTime(updatedAt) : null]);
  }
  console.log(`请假数据插入完成: ${LEAVE_COUNT} 条`);

  // ============================================================
  // 7. 生成 Attendance Records (单次全员查寝快照 ~1000条)
  // ============================================================

  const checkDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const checkDateStr = formatDate(checkDate);

  const approvedLeaves = queryAll(`
    SELECT student_id, start_date, end_date FROM leave_requests
    WHERE status = '已通过' AND start_date <= ? AND end_date >= ?
  `, [checkDateStr, checkDateStr]);

  const leaveStudentIds = new Set(approvedLeaves.map(l => l.student_id));

  let exceptionCount = 0;
  allStudents.forEach(s => {
    let status = '在寝';
    let isException = 0;
    let note = '';

    if (leaveStudentIds.has(s.id)) {
      status = '请假';
      note = '请假期间，免查';
    } else if (Math.random() < 0.03) {
      status = '未归';
      isException = 1;
      note = rand(['晚归未登记','未提前报备','联系不上']);
      exceptionCount++;
    } else if (Math.random() < 0.05) {
      status = '免查';
      note = '宿管现场确认在寝';
    }

    const checkTime = new Date(checkDate.getTime() + 22 * 60 * 60 * 1000 + randInt(0, 120) * 60 * 1000);

    run(`INSERT INTO attendance_records (date, building_id, room_id, student_id, status, check_time, confirmed_by, note, is_exception)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [checkDateStr, s.building_id, s.room_id, s.id, status,
         formatDateTime(checkTime), `宿管员${randInt(1,6)}号`, note, isException]);
  });
  console.log(`查寝数据插入完成: ${allStudents.length} 条 (异常未归 ${exceptionCount} 人)`);

  // ============================================================
  // 8. 生成预置 Users 账号
  // ============================================================

  run('INSERT INTO users (username, password, role, name, phone, building_id) VALUES (?, ?, ?, ?, ?, ?)',
      ['student', '123456', 'student', '演示学生', genPhone(), null]);
  run('INSERT INTO users (username, password, role, name, phone, building_id) VALUES (?, ?, ?, ?, ?, ?)',
      ['admin', '123456', 'dorm_admin', '张宿管', genPhone(), 1]);
  run('INSERT INTO users (username, password, role, name, phone, building_id) VALUES (?, ?, ?, ?, ?, ?)',
      ['leader', '123456', 'leader', '李主任', genPhone(), null]);
  console.log('预置账号插入完成');

  // ============================================================
  // 9. 数据统计与保存
  // ============================================================

  console.log('\n========== 数据库初始化完成 ==========');
  console.log(`数据库路径: ${DB_PATH}`);
  console.log(`楼栋数量: ${queryAll('SELECT COUNT(*) as c FROM buildings')[0].c}`);
  console.log(`房间数量: ${queryAll('SELECT COUNT(*) as c FROM rooms')[0].c}`);
  console.log(`学生数量: ${queryAll('SELECT COUNT(*) as c FROM students')[0].c}`);
  console.log(`工单数量: ${queryAll('SELECT COUNT(*) as c FROM repair_tickets')[0].c}`);
  console.log(`请假数量: ${queryAll('SELECT COUNT(*) as c FROM leave_requests')[0].c}`);
  console.log(`查寝数量: ${queryAll('SELECT COUNT(*) as c FROM attendance_records')[0].c}`);
  console.log(`预置账号: ${queryAll('SELECT COUNT(*) as c FROM users')[0].c}`);

  const invalidTickets = queryAll(`SELECT COUNT(*) as c FROM repair_tickets WHERE completed_at IS NOT NULL AND completed_at < created_at`)[0].c;
  const invalidLeaves = queryAll(`SELECT COUNT(*) as c FROM leave_requests WHERE end_date < start_date`)[0].c;
  console.log(`\n一致性校验: 无效工单时间 ${invalidTickets} 条, 无效请假时间 ${invalidLeaves} 条`);

  // 导出并保存
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
  console.log('\n数据库文件已保存');
});
