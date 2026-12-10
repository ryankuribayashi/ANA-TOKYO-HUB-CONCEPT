// Freighter schedule at the Tokyo Mega Hub cargo terminal, from the published winter 2026/27 timetables.
// Sources: research_notes/Cargo airlines Tokyo schedules/ (ANA Cargo Dec 2026 PDF, NCA W26 timetable,
// FlightMapper filings, JAL Cargo winter plan). Rows marked est: true have estimated days/times.
// Days: 0 = Sun … 6 = Sat (JST). arrDays = days it lands in Tokyo, depDays = days it leaves Tokyo.
// One row = one rotation (inbound + outbound). Ac codes are the 3D map's aircraft keys.
const D7 = [0, 1, 2, 3, 4, 5, 6];
const cargoRow = meta => r => ({ ...meta, inNo: r[0], outNo: r[1], from: r[2], city: r[3], arr: r[4], arrDays: r[5], dep: r[6], depDays: r[7], ac: r[8] });
const CARGO = [
  // ── ANA Cargo (777F · 767F) ──
  ...[
    ['NH8421', 'NH8422', 'ORD', 'Chicago', '14:00', [2, 3, 5, 0], '10:20', [1, 2, 4, 6], '77F'],
    ['NH8401', 'NH8402', 'ORD', 'Chicago', '19:50', [1, 4, 6], '16:00', [0, 3, 5], '77F'],
    ['NH8417', 'NH8418', 'LAX', 'Los Angeles', '20:00', [3], '20:00', [2], '77F'],
    ['NH8407', 'NH8408', 'LAX', 'Los Angeles', '21:50', [0], '21:50', [6], '77F'],
    ['NH8431', 'NH8432', 'PVG', 'Shanghai', '06:25', [1, 2, 3, 4, 5, 6], '22:00', [0, 1, 2, 3, 4, 5], '77F'],
    ['NH8517', 'NH8518', 'PVG', 'Shanghai', '06:40', [0, 1, 3, 4, 6], '22:15', [0, 2, 3, 5, 6], '76F'],
    ['NH8507', 'NH8508', 'BKK', 'Bangkok', '12:30', [0, 1, 4, 5, 6], '21:40', [0, 3, 4, 5, 6], '76F'],
    ['NH8447', 'NH8448', 'HAN', 'Hanoi', '08:10', [0, 2, 4, 5], '19:15', [1, 3, 4, 6], '76F'],
    ['NH8475', 'NH8476', 'ICN', 'Seoul', '16:15', [0, 2, 3, 4, 5, 6], '09:20', [0, 2, 3, 4, 5, 6], '76F'],
    ['NH8511', 'NH8512', 'HKG', 'Hong Kong', '08:00', [2, 3, 4, 5, 6], '20:30', [1, 2, 3, 4, 5], '76F'],
    ['NH8513', 'NH8514', 'HKG', 'Hong Kong', '21:05', [0], '09:55', [0], '76F'],
    ['NH8441', 'NH8442', 'TPE', 'Taipei', '19:05', [0, 2, 3, 4, 5, 6], '10:05', [0, 2, 3, 4, 5, 6], '76F'],
    ['NH8527', 'NH8528', 'PEK', 'Beijing', '08:15', [1, 5], '22:35', [0, 4], '76F'],
    ['NH8501', 'NH8502', 'DLC', 'Dalian', '20:10', [2, 3, 4, 5, 6], '12:25', [2, 3, 4, 5, 6], '76F'],
    ['NH8427', 'NH8428', 'TAO', 'Qingdao', '06:25', [1, 2, 3, 6], '22:30', [0, 1, 2, 5], '76F'],
    ['NH8515', 'NH8516', 'XMN', 'Xiamen', '21:00', [0, 2, 4, 5], '11:00', [0, 2, 4, 5], '76F'],
    ['NH8525', 'NH8526', 'XMN', 'Xiamen', '06:10', [0, 2], '20:10', [1, 6], '76F'],
    ['NH8489', 'NH8490', 'CAN', 'Guangzhou', '07:50', [0, 2, 3, 4, 5, 6], '20:35', [1, 2, 3, 4, 5, 6], '76F'],
  ].map(cargoRow({ al: 'NH', airline: 'ANA Cargo', carrier: 'ANA', tail: 'ANA', group: 'Japanese' })),
  // ── Nippon Cargo Airlines (747-8F) ──
  ...[
    ['KZ143', 'KZ134', 'ORD', 'Chicago', '06:15', [1, 2, 4, 5], '23:10', [0, 2, 3, 6], '74F'],
    ['KZ141', 'KZ132', 'ORD', 'Chicago', '16:25', [1], '11:30', [0], '74F'],
    ['KZ101', 'KZ108', 'LAX', 'Los Angeles', '10:00', D7, '10:10', D7, '74F'],
    ['KZ115', 'KZ114', 'JFK', 'New York', '07:10', [3], '21:30', [1], '74F'],
    ['KZ175', 'KZ164', 'DFW', 'Dallas', '13:25', [0], '23:30', [5], '74F'],
    ['KZ173', 'KZ172', 'DFW', 'Dallas', '06:15', [2], '22:10', [0], '74F'],
    ['KZ049', 'KZ004', 'MXP', 'Milan', '09:10', [0, 4, 5], '21:20', [2, 3, 5], '74F'],
    ['KZ039', 'KZ038', 'FRA', 'Frankfurt', '09:30', [1, 6], '23:25', [4, 6], '74F'],
    ['KZ226', 'KZ225', 'PVG', 'Shanghai', '19:50', [0, 2, 3, 4, 5, 6], '11:05', [0, 2, 3, 4, 5, 6], '74F'],
    ['KZ228', 'KZ227', 'PVG', 'Shanghai', '07:45', [0, 2, 3, 4, 5, 6], '22:40', [1, 2, 3, 4, 5, 6], '74F'],
    ['KZ202', 'KZ203', 'HKG', 'Hong Kong', '07:35', D7, '20:20', D7, '74F'],
    ['KZ206', 'KZ209', 'HKG', 'Hong Kong', '20:20', [0, 1, 3], '09:25', [0, 1, 3], '74F'],
    ['KZ254', 'KZ235', 'BKK', 'Bangkok', '17:50', [3, 5], '22:40', [2, 4], '74F'],
    ['KZ262', 'KZ263', 'BKK', 'Bangkok', '17:50', [6], '22:40', [5], '74F'],
    ['KZ242', 'KZ241', 'TPE', 'Taipei', '18:50', [4, 5], '09:25', [4, 5], '74F'],
    // Atlas Air 747-400Fs flown for NCA
    ['KZ7143', 'KZ7134', 'ORD', 'Chicago', '06:15', [1, 3, 5, 6, 0], '22:15', [1, 3, 4, 5, 6], '74Y', 'Atlas Air (for NCA)'],
    ['KZ7101', 'KZ7108', 'LAX', 'Los Angeles', '09:15', [2], '08:40', [1], '74Y', 'Atlas Air (for NCA)'],
    ['KZ7171', 'KZ7172', 'DFW', 'Dallas', '16:50', [4, 6, 0], '10:05', [3, 5, 6], '74Y', 'Atlas Air (for NCA)'],
  ].map(r => cargoRow({ al: 'KZ', airline: r[9] || 'Nippon Cargo Airlines', carrier: 'NCA', tail: r[9] ? '#1f2a44' : '#0a2c6b', group: r[9] ? 'US integrators & all-cargo' : 'Japanese' })(r)),
  // ── JAL Cargo (767-300BCF) — frequencies from JAL's winter plan; days and times estimated ──
  ...[
    ['JL6778', 'JL6777', 'TSN', 'Tianjin', '19:40', D7, '10:30', D7, '76F'],
    ['JL6782', 'JL6781', 'HKG', 'Hong Kong', '07:30', [0, 2, 3, 4, 5, 6], '21:00', [1, 2, 3, 4, 5, 6], '76F'],
    ['JL6744', 'JL6743', 'TPE', 'Taipei', '17:30', [0, 1, 3, 5], '10:00', [0, 1, 3, 5], '76F'],
    ['JL6752', 'JL6751', 'HAN', 'Hanoi', '07:20', [5], '20:00', [4], '76F'],
  ].map(cargoRow({ al: 'JL', airline: 'JAL Cargo', carrier: 'JAL', tail: 'JAL', group: 'Japanese', est: true })),
  // ── Asia / Europe / Middle East all-cargo airlines ──
  ...[
    ['LD208', 'LD209', 'HKG', 'Hong Kong', '08:15', [2, 3, 4, 5, 6, 0], '21:30', [1, 2, 3, 4, 5, 6], '74Y', 'LD', 'Air Hong Kong', '#0b6e4f'],
    ['CX6', 'CX5', 'HKG', 'Hong Kong', '06:15', [0, 2, 3, 4, 6], '08:20', [0, 2, 3, 4, 6], '74F', 'CX', 'Cathay Cargo', '#005d63'],
    ['CV7332', 'CV7332', 'LUX', 'Luxembourg', '17:30', [3], '19:30', [3], '74F', 'CV', 'Cargolux', '#c8102e'],
    ['CV6775', 'CV6776', 'LUX', 'Luxembourg', '16:30', [3, 6], '19:00', [3, 6], '74F', 'CV', 'Cargolux (for JAL)', '#c8102e', true],
    ['CK241', 'CK242', 'PVG', 'Shanghai', '06:40', [3, 5, 6], '09:55', [3, 5, 6], '77F', 'CK', 'China Cargo Airlines', '#1a3d8f', true],
    ['EK9413', 'EK9414', 'DXB', 'Dubai', '10:00', [6, 3], '12:00', [6, 3], '77F', 'EK', 'Emirates SkyCargo', '#d71a21', true],
  ].map(r => cargoRow({ al: r[9], airline: r[10], carrier: r[9], tail: r[11], group: 'Asia, Europe & Middle East', est: !!r[12] })(r)),
  // ── US integrators & all-cargo airlines (observed Dec 2026 patterns; times rounded) ──
  ...[
    ['FX15', 'FX15', 'MEM', 'Memphis (on to Taipei)', '08:10', D7, '12:30', D7, '77F', 'FX', 'FedEx Express', '#4D148C'],
    ['FX6030', 'FX6032', 'CAN', 'Guangzhou (on to Anchorage / Dallas)', '09:00', [1, 2, 3, 4, 5, 6], '11:07', [0, 2, 4, 6], '77F', 'FX', 'FedEx Express', '#4D148C'],
    ['FX5608', 'FX5154', 'CAN', 'Guangzhou (on to Seoul)', '08:10', [0, 1, 3, 4, 5, 6], '09:50', [1, 2, 3, 4, 5], '77F', 'FX', 'FedEx Express', '#4D148C'],
    ['FX5324', 'FX5835', 'KIX', 'Osaka (on to Seoul / Beijing)', '06:20', [1, 3, 5], '09:45', [1, 3, 5], '77F', 'FX', 'FedEx Express', '#4D148C'],
    ['5X108', '5X108', 'SDF', 'Louisville (on to Shanghai)', '08:00', [2, 3, 4, 5, 6], '11:15', [2, 3, 4, 5, 6], '74F', '5X', 'UPS Airlines', '#351C15'],
    ['5X109', '5X109', 'PVG', 'Shanghai (on to Anchorage / Louisville)', '20:30', [0, 1, 2, 3, 4, 5], '21:55', [0, 1, 2, 3, 4, 5], '74F', '5X', 'UPS Airlines', '#351C15'],
    ['K4550', 'K4551', 'ORD', 'Chicago (for JAL)', '10:30', [0, 1, 3, 4, 5, 6], '13:30', [0, 1, 3, 4, 5, 6], '74Y', 'K4', 'Kalitta Air', '#9b1c1c'],
    ['K4216', 'K4217', 'CVG', 'Cincinnati (DHL network)', '07:30', [2, 3, 4, 5, 6], '10:30', [2, 3, 4, 5, 6], '77F', 'K4', 'Kalitta Air', '#9b1c1c'],
    ['K4242', 'K4242', 'CVG', 'Cincinnati (on to Hong Kong)', '16:40', [5, 6], '19:15', [5, 6], '77F', 'K4', 'Kalitta Air', '#9b1c1c'],
    ['K4255', 'K4253', 'HKG', 'Hong Kong (on to Hamilton / Atlanta)', '11:50', [2, 3, 4, 5, 6], '14:15', [2, 3, 4, 5, 6], '77F', 'K4', 'Kalitta Air', '#9b1c1c'],
    ['5Y6014', '5Y6013', 'LAX', 'Los Angeles (for JAL)', '18:05', [4, 5], '13:10', [5, 6], '74Y', '5Y', 'Atlas Air (for JAL)', '#1f2a44'],
    ['5Y7103', '5Y7106', 'LAX', 'Los Angeles', '19:40', [3, 4, 5], '11:10', [4, 5, 6], '74Y', '5Y', 'Atlas Air', '#1f2a44'],
  ].map(r => cargoRow({ al: r[9], airline: r[10], carrier: r[9], tail: r[11], group: 'US integrators & all-cargo', est: true })(r)),
];
