/* ============================================================
   钙钛矿组件工艺台 — 交互逻辑
   器件结构（反式 p–i–n，从基底到顶电极）：
   FTO(外购) / NiOx(PVD) / SAM(狭缝涂布) / PVK(狭缝涂布)
   / 钝化(狭缝涂布) / C60(蒸镀) / SnOx(ALD) / ITO(PVD)
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------
     图标
     --------------------------------------------------------- */
  var ICONS = {
    clean:  '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 16v4M3 18h4"/>',
    sputter:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2"/>',
    sam:    '<path d="M4 20h16"/><path d="M12 20V9"/><circle cx="12" cy="6.4" r="2.6"/><path d="m9.6 11.4-2.4 3M14.4 11.4l2.4 3"/>',
    slot:   '<path d="m12 2 9 5.4-9 5.4-9-5.4z"/><path d="m3 13.4 9 5.4 9-5.4"/>',
    pass:   '<path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z"/><path d="M9.5 12h5"/>',
    evap:   '<path d="M17.5 19a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.3 11 4 4 0 0 0 6.6 19z"/><path d="M12 15v-3"/>',
    ald:    '<path d="M20.5 12a8.5 8.5 0 0 1-14.6 6"/><path d="M3.5 12A8.5 8.5 0 0 1 18 6"/><path d="M18 3v3.4h-3.4M6 21v-3.4h3.4"/>',
    ito:    '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M3 16h18M8 20h8"/>',
    laser:  '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    encap:  '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'
  };

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  /* ---------------------------------------------------------
     十道工序
     --------------------------------------------------------- */
  var STEPS = [
    {
      key: "clean", icon: "clean", tag: "STEP 01",
      name: "FTO 基底准备", en: "FTO SUBSTRATE INCOMING & CLEANING",
      sub: "外购镀有 FTO 导电膜的玻璃基底，经来料检验、清洗与表面活化后上线。",
      why: "FTO 的方阻、雾度与表面状态直接决定 NiOx 的成膜质量与组件串联电阻。来料需检验方阻分布、透光率与表面缺陷；清洗去除有机物与颗粒，UV-O₃ 活化提高表面能，保证 NiOx 与后续狭缝涂布液均匀铺展。",
      specs: [
        { k: "来料形态", v: "外购镀 FTO 导电膜玻璃", n: "" },
        { k: "方阻", v: "FTO 面电阻", n: "7–15 Ω/sq" },
        { k: "玻璃厚度", v: "钠钙或硼硅玻璃", n: "1.1–2.2 mm" },
        { k: "雾度", v: "可见光散射", n: "< 3%" },
        { k: "清洗", v: "多槽超声清洗", n: "各 15 min" },
        { k: "活化", v: "UV-O₃ 表面处理", n: "15–30 min" }
      ],
      keys: [
        "来料抽检方阻分布与边缘缺陷，FTO 划伤会造成不可修复的短路或断路。",
        "清洗后 30 min 内进入 NiOx 溅射，避免表面能回落导致覆盖不良。",
        "P1 激光划线安排在清洗之后、NiOx 沉积之前完成。"
      ],
      tags: ["方阻超标", "表面颗粒", "划伤", "浸润不良"],
      tip: "只夹持玻璃边缘，手指接触 FTO 面引入的皮脂会在暗电流测试时才暴露。"
    },
    {
      key: "sputter", icon: "sputter", tag: "STEP 02",
      name: "NiOx 空穴传输层", en: "NiOx HOLE TRANSPORT LAYER · PVD",
      sub: "磁控溅射沉积 NiOx，作为空穴传输层，同时为 SAM 提供锚定表面。",
      why: "NiOx 抽取空穴并阻挡电子，其 Ni³⁺/Ni²⁺ 比例与功函数决定与 SAM 的能级匹配。溅射功率、氧分压与基板温度共同决定薄膜的化学计量比与结晶性：氧分压偏高电导率下降，偏低则氧空位增多、界面复合加剧。",
      specs: [
        { k: "方法", v: "磁控溅射（PVD）", n: "RF / DC" },
        { k: "靶材", v: "Ni 或 NiO 靶", n: "" },
        { k: "厚度", v: "空穴传输层", n: "10–30 nm" },
        { k: "气氛", v: "Ar + O₂ 氧分压调控", n: "" },
        { k: "基板温度", v: "室温至中温", n: "RT–200 °C" },
        { k: "可选退火", v: "空气退火改善结晶", n: "200–300 °C" }
      ],
      keys: [
        "膜层过厚抬高串联电阻，过薄则覆盖不全、FTO 与钙钛矿直接接触。",
        "氧分压是 Ni³⁺ 比例的主控参数，建议用 XPS 建立标定曲线。",
        "溅射后表面需保持洁净，长时间暴露空气会吸附碳氢污染物。"
      ],
      tags: ["覆盖不全", "Ni³⁺ 比例失衡", "靶材中毒", "界面复合"],
      tip: "NiOx 表面状态决定 SAM 的锚定效率。溅射后尽量真空传递或短期受控存放后直接进入下一道工序。"
    },
    {
      key: "slot", icon: "sam", tag: "STEP 03",
      name: "SAM 空穴传输层", en: "SAM HOLE-SELECTIVE MONOLAYER · SLOT-DIE",
      sub: "狭缝涂布制备自组装单分子层，修饰 NiOx 表面并提升空穴选择性。",
      why: "SAM 分子一端锚定在 NiOx 表面，另一端调节表面能与功函数，改善钙钛矿浸润、增强空穴提取并抑制界面复合。狭缝涂布比浸泡法更适合大面积连续生产，但必须精确控制浓度、涂布速度与干燥条件，否则会出现覆盖不均与分子团聚。",
      specs: [
        { k: "方法", v: "狭缝涂布（slot-die）", n: "" },
        { k: "材料", v: "磷酸基 / 羧基锚定分子", n: "如 2PACz 类" },
        { k: "浓度", v: "稀溶液", n: "0.5–2 mM" },
        { k: "溶剂", v: "乙醇 / 异丙醇 / DMF", n: "" },
        { k: "基板温度", v: "室温至中温", n: "RT–100 °C" },
        { k: "退火", v: "促进化学吸附", n: "100 °C × 5–10 min" }
      ],
      keys: [
        "浓度过高会形成多层堆积与分子团聚，反而抬高串联电阻。",
        "涂布速度要与干燥速率匹配，避免 SAM 层出现咖啡环。",
        "涂布后用纯溶剂冲洗，去除物理吸附的多余分子以保证单层性。"
      ],
      tags: ["覆盖不均", "分子团聚", "多层堆积", "浸润性差"],
      tip: "SAM 的精髓是「少即是多」：追求完整单层覆盖，而不是厚度。冲洗步骤决定成败。"
    },
    {
      key: "slot", icon: "slot", tag: "STEP 04",
      name: "PVK 钙钛矿吸光层", en: "PEROVSKITE ABSORBER · SLOT-DIE",
      sub: "狭缝涂布制备大面积钙钛矿吸光层，是组件效率与良率的核心工序。",
      why: "狭缝涂布靠计量泵把前驱体从模具狭缝挤出，随基板移动形成湿膜，再由气流与真空辅助干燥诱导结晶。相比旋涂可放大到平方米级，但成核与生长由干燥动力学主导，对涂布速度、间隙高度、溶液流变、基板温度与风场极其敏感。",
      specs: [
        { k: "方法", v: "狭缝涂布（slot-die）", n: "" },
        { k: "组分", v: "Cs / FA / MA 混合阳离子 + I / Br", n: "" },
        { k: "溶剂", v: "DMF : DMSO 或 2-ME 体系", n: "" },
        { k: "干膜厚度", v: "吸光层", n: "400–800 nm" },
        { k: "干燥", v: "气流辅助 + 真空闪蒸", n: "" },
        { k: "退火", v: "热台或红外", n: "100–150 °C × 10–30 min" }
      ],
      keys: [
        "涂布速度、泵速与模具间隙共同决定湿膜厚度，需先建立工艺窗口。",
        "干燥速率决定成核密度：过快产生针孔与细碎晶粒，过慢引起组分偏析。",
        "大面积必须抑制咖啡环与边缘效应，风场整形往往比调整配方更有效。"
      ],
      tags: ["针孔", "咖啡环", "晶粒细碎", "组分偏析", "厚度不均"],
      tip: "狭缝涂布的核心矛盾是「成膜要慢、干燥要快」。风场与基板温度是两个先要调稳的旋钮。"
    },
    {
      key: "slot", icon: "pass", tag: "STEP 05",
      name: "上界面钝化层", en: "TOP-INTERFACE PASSIVATION · SLOT-DIE",
      sub: "在钙钛矿上表面狭缝涂布超薄钝化层，抑制界面缺陷与离子迁移。",
      why: "钙钛矿上表面缺陷密度最高，未配位的 Pb²⁺ 与卤素空位是非辐射复合中心。钝化层与表面缺陷配位，降低界面复合、抑制卤素迁移，并改善与 C60 的能级匹配。狭缝涂布需要精确控制极薄膜厚，过厚会让钝化层本身变成传输势垒。",
      specs: [
        { k: "方法", v: "狭缝涂布（slot-die）", n: "" },
        { k: "材料", v: "季铵盐 / 2D 钙钛矿 / 聚合物", n: "" },
        { k: "浓度", v: "极稀溶液", n: "0.5–5 mg/mL" },
        { k: "溶剂", v: "异丙醇 / 氯苯 / 混合溶剂", n: "须不溶下层" },
        { k: "厚度", v: "近单层到薄层", n: "1–20 nm" },
        { k: "退火", v: "低温去除溶剂", n: "80–100 °C × 5–10 min" }
      ],
      keys: [
        "溶剂选择比材料本身更关键：必须不溶解下层钙钛矿，否则造成表面刻蚀。",
        "膜厚过厚阻碍电子抽取，宏观表现为 FF 与 J_sc 同时下降。",
        "钝化剂分布均匀性直接反映在 EL 图像的亮度一致性上。"
      ],
      tags: ["界面势垒", "表面刻蚀", "钝化不均", "相分离"],
      tip: "先用候选溶剂做浸润性与溶解性测试，再决定狭缝涂布窗口，比直接试配方省时间。"
    },
    {
      key: "evap", icon: "evap", tag: "STEP 06",
      name: "C60 电子传输层", en: "C60 ELECTRON TRANSPORT LAYER · EVAPORATION",
      sub: "真空热蒸发沉积 C60，形成电子抽取与空穴阻挡层。",
      why: "C60 电子迁移率高、LUMO 能级合适，可从钙钛矿抽取电子并阻挡空穴。热蒸发形成致密且无溶剂损伤的薄膜，适合沉积在敏感的钙钛矿与钝化层之上。蒸镀速率、基板温度与本底真空决定膜层致密性与界面质量。",
      specs: [
        { k: "方法", v: "真空热蒸发", n: "" },
        { k: "材料", v: "C60", n: "" },
        { k: "厚度", v: "电子传输层", n: "20–40 nm" },
        { k: "本底真空", v: "蒸镀前抽真空", n: "< 5×10⁻⁶ Torr" },
        { k: "蒸镀速率", v: "晶振实时监控", n: "0.2–1 Å/s" },
        { k: "基板温度", v: "不额外加热", n: "室温" }
      ],
      keys: [
        "速率过快导致岛状生长与界面缺陷，速率过慢则生产效率低下。",
        "腔体水汽与氧残留会降低 C60 电子迁移率，需充分抽真空并预熔。",
        "C60 易被氧掺杂，蒸镀完成后应尽快进入 ALD 工序。"
      ],
      tags: ["岛状生长", "界面缺陷", "氧掺杂", "腔体污染"],
      tip: "C60 在成核最初几秒的沉积状态往往决定整个界面质量，预熔与稳定速率是必要前置。"
    },
    {
      key: "ald", icon: "ald", tag: "STEP 07",
      name: "SnOx 阻挡层", en: "SnOx BARRIER LAYER · ALD",
      sub: "原子层沉积 SnOx，作为致密阻挡层抑制离子扩散与金属穿透。",
      why: "ALD 通过自限性表面反应逐层生长，能在复杂表面形成无针孔、厚度精确的致密薄膜。SnOx 可抑制碘化物与金属向钙钛矿扩散，并在 C60 与 ITO 之间提供缓冲。但 ALD 的前驱体与温度可能损伤钙钛矿和 C60，必须采用低温工艺并严格控制前驱体暴露时间。",
      specs: [
        { k: "方法", v: "原子层沉积（ALD）", n: "" },
        { k: "材料", v: "SnOx", n: "" },
        { k: "前驱体", v: "TDMASn + H₂O 或 O₃", n: "" },
        { k: "厚度", v: "阻挡层", n: "5–20 nm" },
        { k: "工艺温度", v: "低温窗口", n: "80–120 °C" },
        { k: "生长速率", v: "自限性反应", n: "约 0.1–0.2 nm/循环" }
      ],
      keys: [
        "温度超过 120 °C 会损伤 C60 与钙钛矿，是工艺窗口的硬边界。",
        "前驱体暴露时间不足会造成膜层不连续，直接失去阻挡作用。",
        "每步吹扫必须充分，残留前驱体与副产物会污染界面。"
      ],
      tags: ["膜层不连续", "前驱体残留", "热损伤", "产能瓶颈"],
      tip: "ALD 的低速是大面积产能瓶颈。优化吹扫时间与循环数，通常比一味压低温度更有效。"
    },
    {
      key: "sputter2", icon: "ito", tag: "STEP 08",
      name: "ITO 背电极", en: "ITO BACK ELECTRODE · PVD",
      sub: "磁控溅射沉积 ITO 透明背电极，避免金属电极与碘化物反应。",
      why: "ITO 背电极兼具导电与透光，不含银、铜等易与碘化物反应的金属，可显著改善器件稳定性，也支持半透明与叠层应用。溅射过程中的高能粒子可能损伤 C60 与 SnOx，需要控制溅射功率、靶基距与工作气压，必要时引入缓冲层。",
      specs: [
        { k: "方法", v: "磁控溅射（PVD）", n: "" },
        { k: "靶材", v: "ITO 靶", n: "" },
        { k: "厚度", v: "背电极", n: "100–200 nm" },
        { k: "方阻", v: "成品电极", n: "< 20 Ω/sq" },
        { k: "基板温度", v: "室温，避免损伤下层", n: "RT" },
        { k: "气氛", v: "Ar + 少量 O₂", n: "" }
      ],
      keys: [
        "功率过高造成下层等离子体损伤，功率过低则方阻偏高。",
        "氧分压同时影响 ITO 结晶与透光率，需在方阻和透光之间取平衡。",
        "大面积溅射厚度均匀性应优于 ±5%，否则互连电阻分布不均。"
      ],
      tags: ["等离子体损伤", "方阻偏高", "厚度不均", "透光率不足"],
      tip: "这道工序的本质是取舍：在「溅射损伤」与「接触电阻」之间找到窄窗口。"
    },
    {
      key: "laser", icon: "laser", tag: "STEP 09",
      name: "激光划线互连", en: "LASER SCRIBING P1 / P2 / P3",
      sub: "三道激光划线把整片电池切成串联子电池，时机分散在整条产线中。",
      why: "P1 在 FTO 上刻蚀，位置在 NiOx 溅射之前；P2 刻穿 NiOx / SAM / PVK / 钝化 / C60 / SnOx 并停在 FTO 表面，位置在 ITO 沉积之前；P3 刻穿 ITO 背电极，位于流程末端。三条线之间的死区不发电，其宽度与子电池宽度之比决定几何填充因子 GFF。",
      specs: [
        { k: "P1", v: "刻穿 FTO，在 NiOx 之前", n: "" },
        { k: "P2", v: "刻穿 NiOx→SnOx，停在 FTO，在 ITO 之前", n: "" },
        { k: "P3", v: "刻穿 ITO 背电极，在流程末端", n: "" },
        { k: "死区总宽", v: "P1 到 P3 间距", n: "300–600 µm" },
        { k: "子电池宽度", v: "设计值", n: "5–15 mm" },
        { k: "光源", v: "纳秒 / 皮秒激光", n: "532 / 1064 nm" }
      ],
      keys: [
        "P2 必须完全清穿至 FTO，残留会导致互连电阻升高、I-V 出现 S 形畸变。",
        "C60、SnOx 与钙钛矿的刻蚀阈值差异大，叠层刻蚀参数需单独优化。",
        "三道划线必须严格平行，错位会直接吃掉死区预算。"
      ],
      tags: ["死区损失", "划线错位", "热损伤", "互连电阻"],
      tip: "建议用截面 SEM 确认 P2 刻蚀轮廓，再回推激光参数，比只调功率更可控。"
    },
    {
      key: "encap", icon: "encap", tag: "STEP 10",
      name: "封装与测试", en: "ENCAPSULATION & TESTING",
      sub: "双玻层压、边缘密封，再到 I-V、EL 与湿热老化验证。",
      why: "钙钛矿对水汽、氧气与温度敏感，封装直接决定户外寿命。POE 胶膜阻水性优于 EVA，配合丁基橡胶边缘密封可抑制碘化物迁移。层压完成后需完成 I-V、电致发光与湿热老化测试，才能确认工艺窗口是否稳定。",
      specs: [
        { k: "叠层", v: "前玻璃 / POE / 器件 / POE / 背玻璃", n: "" },
        { k: "层压", v: "真空层压机", n: "120–150 °C" },
        { k: "真空保持", v: "抽真空 + 预压", n: "10–20 min" },
        { k: "边缘密封", v: "丁基橡胶 + 边框", n: "" },
        { k: "稳定性", v: "湿热老化", n: "85 °C / 85% RH × 1000 h" },
        { k: "认证", v: "IEC 61215 / IEC 61730", n: "" }
      ],
      keys: [
        "层压温度过高会使 SAM 与钝化层分解，反而降低效率。",
        "气泡与局部脱层会形成水汽通道，是户外衰减的起点。",
        "MPP 长期追踪比单次 I-V 更能反映真实稳定性。"
      ],
      tags: ["水汽侵入", "脱层", "气泡", "碘化物迁移", "界面腐蚀"],
      tip: "封装前做一次 120 °C 真空除气，能明显减少层压气泡与后期脱层。"
    }
  ];

  /* ---------------------------------------------------------
     累积截面（从光入射侧到底部）
     --------------------------------------------------------- */
  var CROSS_LAYERS = [
    { id: "fto",   name: "FTO 玻璃",  c: "#3f8a95", h: 20 },
    { id: "niox",  name: "NiOx",      c: "#6fbf73", h: 13 },
    { id: "sam",   name: "SAM",       c: "#a8ddab", h: 13 },
    { id: "pvk",   name: "PVK",       c: "#c14a72", h: 17 },
    { id: "pass",  name: "钝化层",    c: "#e0a53f", h: 13 },
    { id: "c60",   name: "C60",       c: "#5b93d6", h: 13 },
    { id: "snox",  name: "SnOx",      c: "#7fb6f0", h: 13 },
    { id: "ito",   name: "ITO",       c: "#c3cbd4", h: 14 },
    { id: "encap", name: "封装",      c: "#4a5460", h: 15 }
  ];

  /* ---------------------------------------------------------
     膜层生长特写数据（与 STEPS 同序）
     --------------------------------------------------------- */
  var SANS = 'font-family="-apple-system,Segoe UI,Microsoft YaHei,sans-serif"';
  var SURF = 452;   // 生长特写的表面基准线：膜层由此向上生长
  var ZBOT = 484;   // 生长特写底部

  var GROW = [
    {
      kind: "clean", target: "fto", env: "40 kHz 超声清洗 + UV-O₃ 活化",
      phases: ["来料方阻与雾度抽检", "多槽超声去除颗粒与油污", "UV-O₃ 提升表面能", "浸润良好，表面活化完成"],
      readout: [["方阻", "7–15 Ω/sq"], ["雾度", "< 3%"], ["水接触角", "疏水 → 亲水"]],
      note: "表面状态决定 NiOx 与钙钛矿的铺展和附着"
    },
    {
      kind: "deposit", target: "niox", h: 48, c: "#6fbf73", env: "Ar⁺ 轰击靶材 → 原子沉积",
      phases: ["靶原子到达表面成核", "岛状生长，彼此孤立", "岛间合并形成连续膜", "柱状生长至 10–30 nm"],
      readout: [["生长厚度", "→ 10–30 nm"], ["O₂ 分压", "Ni³⁺ 比例主控"], ["功函数", "XPS 标定"]],
      note: "氧分压决定 Ni³⁺ 比例与空穴提取势垒"
    },
    {
      kind: "monolayer", target: "sam", c: "#a8ddab", env: "稀溶液 → 化学吸附 → 溶剂冲洗",
      phases: ["分子随溶剂到达表面", "锚定基团化学吸附", "逐步铺满形成单层", "冲洗去除物理吸附分子"],
      readout: [["溶液浓度", "0.5–2 mM"], ["目标", "完整单层覆盖"], ["冲洗", "决定成败"]],
      note: "追求覆盖完整，而不是厚度"
    },
    {
      kind: "crystal", target: "pvk", c: "#c14a72", env: "气流辅助干燥 + 真空闪蒸 + 退火",
      phases: ["湿膜均匀铺展", "成核密度确立", "晶粒生长并互相挤压", "晶粒粗化、溶剂排尽"],
      readout: [["干膜厚度", "400–800 nm"], ["成核密度", "由干燥速率决定"], ["退火", "100–150 °C"]],
      note: "干燥速率决定晶粒尺寸与针孔密度"
    },
    {
      kind: "adsorb", target: "pass", c: "#e0a53f", env: "极稀溶液 → 表面配位钝化",
      phases: ["表面存在未配位 Pb²⁺ 与空位", "钝化分子向缺陷位点吸附", "缺陷位点被逐个覆盖", "形成 1–20 nm 钝化层"],
      readout: [["浓度", "0.5–5 mg/mL"], ["膜厚", "1–20 nm"], ["溶剂", "须不溶下层"]],
      note: "膜厚过厚会变成电子传输势垒"
    },
    {
      kind: "deposit", target: "c60", h: 40, c: "#5b93d6", env: "真空热蒸发 · 分子束入射",
      phases: ["C60 分子在表面成核", "岛状生长，界面粗糙", "岛间合并形成连续膜", "致密覆盖 20–40 nm"],
      readout: [["蒸镀速率", "0.2–1 Å/s"], ["本底真空", "< 5×10⁻⁶ Torr"], ["膜厚", "20–40 nm"]],
      note: "最初几秒的沉积状态决定界面质量"
    },
    {
      kind: "atomic", target: "snox", c: "#7fb6f0", env: "TDMASn ⇄ H₂O / O₃ 交替脉冲",
      phases: ["前驱体脉冲化学吸附", "惰性气体吹扫多余分子", "第二前驱体反应成膜", "循环叠加至 5–20 nm"],
      readout: [["生长速率", "约 0.15 nm/循环"], ["工艺温度", "80–120 °C"], ["膜厚", "5–20 nm"]],
      note: "温度超过 120 °C 会损伤 C60 与钙钛矿"
    },
    {
      kind: "deposit", target: "ito", h: 46, c: "#c3cbd4", env: "Ar⁺ + 少量 O₂ 磁控溅射",
      phases: ["靶原子到达表面成核", "岛状生长并合并", "连续导电膜形成", "长至 100–200 nm"],
      readout: [["方阻", "< 20 Ω/sq"], ["膜厚", "100–200 nm"], ["均匀性", "优于 ±5%"]],
      note: "在溅射损伤与接触电阻之间取平衡"
    },
    {
      kind: "scribe", target: "ito", env: "纳秒 / 皮秒激光 · 532 / 1064 nm",
      phases: ["激光聚焦于叠层表面", "逐层去除功能膜", "刻穿至 FTO 表面", "形成互连通道并清除熔渣"],
      readout: [["P2 刻蚀深度", "停在 FTO"], ["死区总宽", "300–600 µm"], ["子电池宽度", "5–15 mm"]],
      note: "P2 必须清穿至 FTO 才能形成互连"
    },
    {
      kind: "laminate", target: "encap", env: "真空层压 120–150 °C",
      phases: ["叠合前玻璃 / POE / 器件 / POE / 背玻璃", "抽真空并预压排出空气", "升温使胶膜交联粘接", "边缘丁基橡胶密封完成"],
      readout: [["层压温度", "120–150 °C"], ["真空保持", "10–20 min"], ["湿热老化", "85/85 × 1000 h"]],
      note: "气泡与脱层是户外衰减的起点"
    }
  ];

  /* 参数 → 膜层质量 → 器件性能（与 STEPS 同序） */
  var IMPACT = [
    [
      { p: "来料方阻与雾度", pv: "7–15 Ω/sq · 雾度 < 3%", q: "FTO 导电均匀性", qv: "面内电流路径一致", perf: "FF ↑", perfd: "串联电阻稳定", risk: "方阻超差 → 电流拥挤 → 串联电阻升高、FF 下降" },
      { p: "超声清洗时长", pv: "各槽约 15 min", q: "表面洁净度", qv: "无颗粒与有机残留", perf: "并联电阻 ↑", perfd: "漏电与针孔源减少", risk: "清洗不足 → 颗粒残留 → 局部漏电与针孔，良率下降" },
      { p: "UV-O₃ 活化", pv: "15–30 min", q: "表面能与浸润性", qv: "水接触角 < 20°", perf: "J_sc ↑", perfd: "钙钛矿铺展更均匀", risk: "活化不足 → 浸润不良 → 膜层缩孔与覆盖不全" }
    ],
    [
      { p: "氧分压 O₂", pv: "Ar + O₂，主控旋钮", q: "Ni³⁺/Ni²⁺ 比例与功函数", qv: "XPS 标定化学计量比", perf: "V_oc ↑", perfd: "空穴提取势垒降低", risk: "氧分压失衡 → 氧空位或电导下降 → 界面复合、V_oc 下滑" },
      { p: "溅射功率与基板速度", pv: "RF / DC 磁控溅射", q: "膜厚与边缘均匀性", qv: "10–30 nm 且边缘不偏薄", perf: "FF ↑", perfd: "串联电阻可控", risk: "过厚 → 串联电阻升高；过薄 → FTO 裸露导致短路" },
      { p: "基板温度与退火", pv: "RT–200 °C / 200–300 °C 退火", q: "结晶性与致密度", qv: "化学计量比稳定", perf: "稳定性 ↑", perfd: "离子迁移与复合受抑", risk: "结晶不良 → 界面缺陷密度升高 → 效率与寿命同时衰减" }
    ],
    [
      { p: "溶液浓度", pv: "0.5–2 mM", q: "单层覆盖度", qv: "无多层堆积与团聚", perf: "V_oc ↑", perfd: "功函数调制到位", risk: "浓度过高 → 分子团聚与多层堆积 → 串联电阻上升" },
      { p: "涂布速度与基板温度", pv: "与干燥速率匹配", q: "覆盖均匀性", qv: "无咖啡环", perf: "FF ↑", perfd: "EL 亮度一致", risk: "速度失配 → 咖啡环 → 局部复合与效率离散" },
      { p: "溶剂冲洗", pv: "涂布后纯溶剂冲洗", q: "物理吸附分子残留", qv: "仅保留化学吸附单层", perf: "FF ↑", perfd: "接触电阻降低", risk: "冲洗不足 → 多余分子残留 → 空穴提取受阻" }
    ],
    [
      { p: "涂布速度 / 泵速 / 模具间隙", pv: "先建立工艺窗口", q: "湿膜厚度与均匀性", qv: "干膜 400–800 nm", perf: "J_sc ↑", perfd: "吸光与厚度匹配", risk: "湿膜不均 → 干膜厚度波动 → 组件效率分布离散" },
      { p: "干燥速率（风场 / 真空闪蒸）", pv: "成核密度主控参数", q: "晶粒尺寸与致密度", qv: "针孔与晶界复合减少", perf: "J_sc ↑ · V_oc ↑", perfd: "非辐射复合损失降低", risk: "干燥过快 → 针孔与细碎晶粒；过慢 → 组分偏析" },
      { p: "退火温度与时间", pv: "100–150 °C × 10–30 min", q: "结晶度与相纯度", qv: "无残留溶剂与相分离", perf: "稳定性 ↑", perfd: "相稳定、离子迁移受抑", risk: "欠退火 → 残留溶剂；过退火 → 相分解与界面损伤" }
    ],
    [
      { p: "钝化剂浓度", pv: "0.5–5 mg/mL", q: "覆盖度与膜厚", qv: "1–20 nm 近单层", perf: "V_oc ↑", perfd: "表面缺陷被钝化", risk: "浓度过高 → 膜厚偏大 → 成为电子势垒，FF 与 J_sc 同时下降" },
      { p: "溶剂选择", pv: "须不溶解下层钙钛矿", q: "表面完整性", qv: "无刻蚀与相分离", perf: "V_oc ↑ · FF ↑", perfd: "界面保持完整", risk: "溶剂过强 → 刻蚀钙钛矿表面 → V_oc 明显下降" },
      { p: "退火温度", pv: "80–100 °C × 5–10 min", q: "吸附稳定性与分布均匀性", qv: "无残留溶剂", perf: "稳定性 ↑", perfd: "缺陷钝化可持续", risk: "温度偏高 → 钝化层分解 → 老化过程中钝化失效" }
    ],
    [
      { p: "蒸镀速率", pv: "0.2–1 Å/s", q: "膜层致密性与界面缺陷", qv: "连续覆盖无针孔", perf: "FF ↑", perfd: "电子抽取顺畅", risk: "速率过快 → 岛状生长 → 界面缺陷与串联电阻升高" },
      { p: "本底真空", pv: "< 5×10⁻⁶ Torr", q: "氧 / 水掺杂程度", qv: "电子迁移率高", perf: "FF ↑ · 稳定性 ↑", perfd: "电子陷阱密度降低", risk: "真空不足 → 氧掺杂 → 电子迁移率与稳定性下降" },
      { p: "膜厚", pv: "20–40 nm", q: "覆盖完整性与串联电阻", qv: "无针孔、厚度适中", perf: "J_sc ↑", perfd: "电子收集充分", risk: "过薄 → 覆盖不全漏电；过厚 → 串联电阻上升" }
    ],
    [
      { p: "工艺温度", pv: "80–120 °C 硬上限", q: "下层是否受热损伤", qv: "C60 与钙钛矿保持完好", perf: "V_oc ↑ · 稳定性 ↑", perfd: "避免热损伤", risk: "超过 120 °C → 损伤 C60 与钙钛矿 → V_oc 与稳定性下降" },
      { p: "前驱体脉冲与吹扫时间", pv: "自限性反应窗口", q: "膜层连续性与致密度", qv: "无针孔、无前驱体残留", perf: "稳定性 ↑", perfd: "阻隔能力建立", risk: "暴露或吹扫不足 → 膜层不连续 → 失去阻挡作用" },
      { p: "循环数与厚度", pv: "5–20 nm", q: "对离子与金属的阻隔", qv: "碘化物与金属扩散受抑", perf: "稳定性 ↑", perfd: "老化衰减变慢", risk: "厚度不足 → 碘化物穿透 → 界面腐蚀与效率持续衰减" }
    ],
    [
      { p: "溅射功率与靶基距", pv: "低功率、大靶基距", q: "下层等离子体损伤", qv: "C60 与 SnOx 未被破坏", perf: "V_oc ↑ · FF ↑", perfd: "界面缺陷减少", risk: "功率过高 → 等离子体损伤下层 → V_oc 与 FF 下降" },
      { p: "氧分压与溅射功率", pv: "Ar + 少量 O₂", q: "方阻与透光率", qv: "方阻 < 20 Ω/sq", perf: "FF ↑ · J_sc ↑", perfd: "导电与透光兼顾", risk: "氧气不足 → 方阻偏高；氧气过量 → 透光率下降" },
      { p: "厚度均匀性", pv: "优于 ±5%", q: "互连电阻分布", qv: "面内一致", perf: "组件 FF ↑", perfd: "子电池电流匹配", risk: "厚度不均 → 互连电阻分布不均 → 电流失配、FF 下降" }
    ],
    [
      { p: "P1–P3 划线间距", pv: "死区 300–600 µm", q: "死区宽度与遮挡面积", qv: "死区占用最小化", perf: "GFF ↑", perfd: "有效发电面积提升", risk: "间距过大 → 死区变宽 → 组件效率与 GFF 下降" },
      { p: "激光能量密度", pv: "针对叠层单独优化", q: "刻蚀深度与轮廓", qv: "P2 清穿至 FTO", perf: "FF ↑", perfd: "互连电阻降低", risk: "刻蚀不净 → 互连电阻升高 → I-V 出现 S 形畸变" },
      { p: "光斑尺寸与对准精度", pv: "纳秒 / 皮秒激光", q: "划线平行度", qv: "无错位与搭接", perf: "良率 ↑", perfd: "子电池一致性提高", risk: "划线错位 → 搭接或断路 → 子电池失配甚至报废" }
    ],
    [
      { p: "层压温度", pv: "120–150 °C", q: "胶膜交联度与下层损伤", qv: "粘接充分、器件完好", perf: "稳定性 ↑", perfd: "阻水结构致密", risk: "温度过高 → SAM 与钝化层分解 → 效率反而下降" },
      { p: "真空保持与预压", pv: "10–20 min", q: "气泡与脱层", qv: "界面无气泡", perf: "稳定性 ↑", perfd: "无进水通道", risk: "气泡残留 → 形成水汽通道 → 户外快速衰减" },
      { p: "边缘密封", pv: "丁基橡胶 + 边框", q: "水汽与碘化物阻隔", qv: "边缘密封完整", perf: "稳定性 ↑", perfd: "通过湿热与热循环", risk: "密封不足 → 边缘进水 → 界面脱层与效率持续下降" }
    ]
  ];

  function layerColor(id) {
    for (var i = 0; i < CROSS_LAYERS.length; i++) if (CROSS_LAYERS[i].id === id) return CROSS_LAYERS[i].c;
    return "#8b95a1";
  }
  function layerName(id) {
    for (var i = 0; i < CROSS_LAYERS.length; i++) if (CROSS_LAYERS[i].id === id) return CROSS_LAYERS[i].name;
    return "";
  }
  function envLabel(t, y) {
    return '<text x="178" y="' + (y || 350) + '" text-anchor="middle" ' + MONO + ' font-size="10" fill="#8b95a1">' + t + "</text>";
  }
  function zoomBase(t) {
    return '<rect x="52" y="' + SURF + '" width="252" height="' + (ZBOT - SURF) + '" rx="3" fill="#151b23" stroke="#2b3340"/>' +
      '<rect x="52" y="' + SURF + '" width="252" height="4" fill="#3f8a95" fill-opacity=".75"/>' +
      '<text x="60" y="' + (ZBOT - 7) + '" ' + SANS + ' font-size="9" fill="#6d7885">' + t + "</text>";
  }

  /* 清洗活化：污染物脱附 + 亲水性提升 */
  function gClean() {
    var s = envLabel("超声清洗 + UV-O₃ 活化");
    s += '<rect x="52" y="' + SURF + '" width="252" height="' + (ZBOT - SURF) + '" rx="3" fill="#16232b" stroke="#2b3340"/>';
    s += '<rect x="52" y="' + SURF + '" width="252" height="5" fill="#3f8a95" fill-opacity=".8"/>';
    s += '<text x="60" y="' + (ZBOT - 7) + '" ' + SANS + ' font-size="9" fill="#6d7885">玻璃 / FTO 导电膜</text>';
    for (var i = 0; i < 7; i++) {
      s += '<circle class="fade fade-' + ((i % 4) + 1) + '" cx="' + (72 + i * 32) + '" cy="' + (SURF - 3 - (i % 2) * 2) +
        '" r="' + (2.4 + (i % 3) * 0.9) + '" fill="#e2704f"/>';
    }
    for (i = 0; i < 5; i++) {
      s += '<line class="uv-ray" x1="' + (96 + i * 38) + '" y1="368" x2="' + (88 + i * 40) + '" y2="' + (SURF - 6) +
        '" stroke="#f2b230" stroke-opacity=".5" stroke-width="1.6" style="animation-delay:' + (i * 0.2).toFixed(2) + 's"/>';
    }
    s += '<g class="drop"><ellipse cx="252" cy="' + (SURF - 7) + '" rx="17" ry="8" fill="#8fdcd2" fill-opacity=".3" ' +
      'stroke="#2fc0ae" stroke-opacity=".75"/></g>';
    s += '<text x="252" y="' + (SURF - 24) + '" text-anchor="middle" ' + MONO + ' font-size="9" fill="#2fc0ae">接触角变小</text>';
    return s;
  }

  /* 溅射 / 蒸镀：由薄到厚的连续生长 */
  function gDeposit(c, H, env) {
    var s = envLabel(env);
    s += zoomBase("下层：已沉积膜层");
    s += '<g class="grow-film">';
    s += '<rect x="56" y="' + (SURF - H) + '" width="244" height="' + H + '" rx="2" fill="' + c + '" fill-opacity=".82"/>';
    s += '<rect x="56" y="' + (SURF - H) + '" width="244" height="' + Math.round(H * 0.24) + '" rx="2" fill="#ffffff" fill-opacity=".12"/>';
    for (var k = 0; k < 9; k++) {
      var cx = 68 + k * 26;
      s += '<line x1="' + cx + '" y1="' + (SURF - H + 8) + '" x2="' + cx + '" y2="' + (SURF - 3) +
        '" stroke="#0b0d10" stroke-opacity=".18" stroke-width="1"/>';
    }
    s += "</g>";
    for (var i = 0; i < 9; i++) {
      s += '<circle class="rain-fall" cx="' + (64 + (i * 79) % 236) + '" cy="' + (366 + (i % 3) * 7) + '" r="' +
        (2.2 + (i % 3) * 0.7) + '" fill="#eef4fb" fill-opacity=".85" stroke="' + c +
        '" stroke-width="1" style="animation-delay:' + (i * 0.2).toFixed(2) + 's"/>';
    }
    return s;
  }

  /* SAM：单分子层逐点锚定，再冲洗 */
  function gMono(c, env) {
    var s = envLabel(env);
    s += zoomBase("NiOx 表面：锚定位点");
    for (var i = 0; i < 10; i++) {
      var x = 68 + i * 23;
      s += '<circle cx="' + x + '" cy="' + (SURF - 1) + '" r="1.5" fill="#6fbf73" fill-opacity=".85"/>';
      s += '<g class="mol seq-' + ((i % 5) + 1) + '">' +
        '<line x1="' + x + '" y1="' + SURF + '" x2="' + x + '" y2="' + (SURF - 13) + '" stroke="' + c + '" stroke-width="1.6"/>' +
        '<circle cx="' + x + '" cy="' + (SURF - 15) + '" r="3" fill="' + c + '"/></g>';
    }
    s += '<path class="rinse" d="M52 ' + (SURF - 26) + 'h252" stroke="#7fb6f0" stroke-width="2" stroke-dasharray="5 6"/>';
    s += '<text x="304" y="' + (SURF - 34) + '" text-anchor="end" ' + MONO + ' font-size="9" fill="#7fb6f0">溶剂冲洗</text>';
    return s;
  }

  /* 钙钛矿：湿膜 → 成核 → 晶粒生长 */
  function gCrystal(c, env) {
    var s = envLabel(env);
    s += zoomBase("NiOx + SAM 底层");
    s += '<rect class="wet-film" x="56" y="' + (SURF - 56) + '" width="244" height="56" rx="2" fill="#8a4761" fill-opacity=".32"/>';
    var pal = ["#c14a72", "#d2507a", "#a83f63", "#e0698f", "#b8456a", "#cf5a7e"];
    for (var i = 0; i < 6; i++) {
      var x0 = 58 + i * 40;
      s += '<g class="grain"><polygon points="' +
        (x0 + 1) + "," + SURF + " " + (x0 + 4) + "," + (SURF - 32) + " " + (x0 + 19) + "," + (SURF - 52) + " " +
        (x0 + 36) + "," + (SURF - 32) + " " + (x0 + 39) + "," + SURF +
        '" fill="' + pal[i] + '" fill-opacity=".95" stroke="#5c2540" stroke-width=".8"/></g>';
    }
    for (var h = 0; h < 4; h++) {
      s += '<path class="anim-heat" d="M' + (110 + h * 46) + " " + (SURF - 62) + 'c5-9-5-14 0-24" stroke="#f2b230" ' +
        'stroke-width="1.8" fill="none" stroke-linecap="round" style="animation-delay:' + (h * 0.2).toFixed(2) + 's"/>';
    }
    return s;
  }

  /* 钝化：缺陷位点被逐个覆盖 */
  function gAdsorb(c, env) {
    var s = envLabel(env);
    s += zoomBase("钙钛矿上表面：未配位 Pb²⁺ 与卤素空位");
    for (var i = 0; i < 8; i++) {
      var x = 70 + i * 29;
      var k = (i % 5) + 1;
      s += '<circle cx="' + x + '" cy="' + (SURF - 2) + '" r="2.7" fill="#e2704f" fill-opacity=".85"/>';
      s += '<circle class="seq seq-' + k + '" cx="' + x + '" cy="' + (SURF - 2) + '" r="3.6" fill="#2fc0ae" fill-opacity=".85"/>';
      s += '<g class="mol seq-' + k + '">' +
        '<line x1="' + x + '" y1="' + (SURF - 4) + '" x2="' + x + '" y2="' + (SURF - 15) + '" stroke="' + c + '" stroke-width="1.4"/>' +
        '<circle cx="' + x + '" cy="' + (SURF - 17) + '" r="3.4" fill="' + c + '"/></g>';
    }
    return s;
  }

  /* ALD：一个循环长一层 */
  function gAtomic(c, env) {
    var s = envLabel(env);
    s += zoomBase("C60 表面：自限性表面反应");
    for (var i = 0; i < 5; i++) {
      s += '<rect class="seq seq-' + (i + 1) + '" x="56" y="' + (SURF - 8 * (i + 1)) + '" width="244" height="7" rx="2" ' +
        'fill="' + c + '" fill-opacity=".85"/>';
    }
    for (var k = 0; k < 6; k++) {
      s += '<circle class="rain-fall" cx="' + (68 + k * 41) + '" cy="' + (366 + (k % 2) * 8) + '" r="2.2" fill="' +
        (k % 2 ? "#f2b230" : "#7fb6f0") + '" style="animation-delay:' + (k * 0.28).toFixed(2) + 's"/>';
    }
    return s;
  }

  /* 激光划线：刻蚀通道形成 */
  function gScribe() {
    var s = envLabel("532 / 1064 nm 激光 · P2 互连通道", 340);
    var bands = [
      ["FTO", "#3f8a95", 22], ["NiOx", "#6fbf73", 12], ["SAM", "#a8ddab", 10], ["PVK", "#c14a72", 22],
      ["钝化", "#e0a53f", 10], ["C60", "#5b93d6", 12], ["SnOx", "#7fb6f0", 10], ["ITO", "#c3cbd4", 16]
    ];
    var stopFrom = 22;
    var y = ZBOT, i;
    for (i = 0; i < bands.length; i++) {
      var h = bands[i][2];
      y -= h;
      s += '<rect x="52" y="' + y + '" width="252" height="' + h + '" fill="' + bands[i][1] + '" fill-opacity=".72"/>';
      s += '<text x="60" y="' + (y + h - 5) + '" ' + SANS + ' font-size="9" font-weight="600" fill="#0e1116">' + bands[i][0] + "</text>";
    }
    var topY = y, stopY = ZBOT - stopFrom;
    s += '<rect class="groove" x="165" y="' + topY + '" width="26" height="' + (stopY - topY) + '" fill="#0b0d10"/>';
    s += '<line class="anim-pulse" x1="178" y1="' + topY + '" x2="178" y2="' + stopY +
      '" stroke="#f2b230" stroke-width="1.4" stroke-dasharray="4 4"/>';
    for (i = 0; i < 6; i++) {
      s += '<circle class="rain-fall" cx="' + (150 + i * 12) + '" cy="' + (topY - 16) + '" r="1.6" fill="#f2b230" ' +
        'fill-opacity=".8" style="animation-delay:' + (i * 0.25).toFixed(2) + 's"/>';
    }
    s += '<text x="178" y="' + (topY - 10) + '" text-anchor="middle" ' + MONO + ' font-size="9.5" fill="#f2b230">刻穿至 FTO 表面后停止</text>';
    return s;
  }

  /* 封装：叠层合片与密封 */
  function gLami() {
    var s = envLabel("抽真空 → 预压 → 升温交联", 326);
    var bands = [
      { t: "前玻璃", c: "#8fdcd2", o: .24, y: 352, h: 18, k: "lam-down" },
      { t: "POE 胶膜", c: "#f2b230", o: .5, y: 370, h: 14, k: "lam-down" },
      { t: "电池器件", c: "#c14a72", o: .72, y: 384, h: 22, k: "" },
      { t: "POE 胶膜", c: "#f2b230", o: .5, y: 406, h: 14, k: "lam-up" },
      { t: "背玻璃", c: "#8fdcd2", o: .24, y: 420, h: 18, k: "lam-up" }
    ];
    bands.forEach(function (b) {
      s += "<g" + (b.k ? ' class="' + b.k + '"' : "") + ">" +
        '<rect x="60" y="' + b.y + '" width="176" height="' + b.h + '" rx="3" fill="' + b.c + '" fill-opacity="' + b.o + '"/>' +
        '<text x="244" y="' + (b.y + b.h - 4) + '" ' + MONO + ' font-size="9" fill="#8b95a1">' + b.t + "</text></g>";
    });
    s += '<rect x="52" y="352" width="8" height="86" rx="3" fill="#e2704f" fill-opacity=".5"/>';
    s += '<rect x="236" y="352" width="8" height="86" rx="3" fill="#e2704f" fill-opacity=".5"/>';
    s += '<rect class="lam-heat" x="74" y="302" width="148" height="14" rx="5" fill="#242c37" stroke="#4a5460"/>';
    s += '<text x="148" y="313" text-anchor="middle" ' + MONO + ' font-size="9" fill="#8b95a1">加热压板</text>';
    s += '<text x="60" y="458" ' + MONO + ' font-size="9.5" fill="#8b95a1">两层 POE 交联粘接 · 丁基橡胶边缘密封</text>';
    s += '<text x="60" y="476" ' + MONO + ' font-size="9.5" fill="#2fc0ae">水汽 / 碘化物侵入通道被阻断</text>';
    return s;
  }

  /* 全叠层状态：标记已生长 / 本步新增 */
  function miniStack(i) {
    var s = "", RH = 16;
    CROSS_LAYERS.forEach(function (L, k) {
      var y = ZBOT - RH * (k + 1) + 1;
      var on = ACTIVE[i].indexOf(L.id) > -1;
      var isT = GROW[i].target === L.id;
      s += '<rect x="336" y="' + y + '" width="134" height="' + (RH - 2) + '" rx="2" fill="' + L.c +
        '" fill-opacity="' + (on ? .9 : .1) + '"' + (on ? "" : ' stroke="#3a4350" stroke-dasharray="3 3"') + "/>";
      if (isT) {
        s += '<rect class="mini-pulse" x="336" y="' + y + '" width="134" height="' + (RH - 2) +
          '" rx="2" fill="none" stroke="#f2b230" stroke-width="1.6"/>';
      }
      s += '<text x="403" y="' + (y + RH - 6) + '" text-anchor="middle" ' + SANS + ' font-size="8.5" font-weight="600" fill="' +
        (on ? "#0e1116" : "#6b7683") + '">' + L.name + "</text>";
    });
    return s;
  }

  /* 阶段进度与关键读数 */
  function growCaptions(i) {
    var g = GROW[i], s = "";
    var ys = [338, 364, 390, 416];
    g.phases.forEach(function (t, k) {
      var y = ys[k], cls = "ph ph-" + (k + 1);
      s += '<circle cx="500" cy="' + (y - 4) + '" r="3.4" fill="#2b3340"/>';
      s += '<circle class="' + cls + '" cx="500" cy="' + (y - 4) + '" r="3.4" fill="#f2b230"/>';
      s += '<circle class="' + cls + '" cx="500" cy="' + (y - 4) + '" r="7" fill="none" stroke="#f2b230" stroke-opacity=".4"/>';
      s += '<text x="514" y="' + y + '" ' + SANS + ' font-size="11.5" fill="#7f8a97">' + t + "</text>";
      s += '<text class="' + cls + '" x="514" y="' + y + '" ' + SANS + ' font-size="11.5" fill="#e9edf2">' + t + "</text>";
    });
    s += '<rect x="492" y="436" width="248" height="4" rx="2" fill="#1f242d"/>';
    s += '<circle class="ph-mark" cx="497" cy="438" r="5" fill="#f2b230"/>';
    g.readout.forEach(function (r, k) {
      var y = 464 + k * 21;
      s += '<text x="492" y="' + y + '" ' + SANS + ' font-size="11" fill="#6d7885">' + r[0] + "</text>";
      s += '<text x="736" y="' + y + '" text-anchor="end" ' + MONO + ' font-size="11" fill="#f2b230">' + r[1] + "</text>";
      s += '<line x1="492" y1="' + (y + 6) + '" x2="736" y2="' + (y + 6) + '" stroke="#1f242d"/>';
    });
    s += '<text x="492" y="540" ' + SANS + ' font-size="10.5" fill="#6d7885">' + g.note + "</text>";
    return s;
  }

  function growthZone(i) {
    var g = GROW[i], c = g.c || layerColor(g.target), s = "";
    var tag = "本步膜层：" + layerName(g.target);
    if (g.kind === "clean") tag = "本步处理：FTO 基底";
    if (g.kind === "scribe") tag = "本步工序：激光划线互连";
    if (g.kind === "laminate") tag = "本步工序：封装层压";
    s += '<line x1="40" y1="272" x2="760" y2="272" stroke="#232932"/>';
    s += '<text x="40" y="290" ' + SANS + ' font-size="11" fill="#a5afba">' + tag + "</text>";
    s += '<text x="736" y="290" text-anchor="end" ' + MONO + ' font-size="10" fill="#6d7885" letter-spacing="1.4">膜层生长过程 · 参数影响链</text>';
    s += '<rect x="40" y="296" width="276" height="200" rx="8" fill="#0d1219" stroke="#232932"/>';
    s += '<rect x="330" y="296" width="146" height="200" rx="8" fill="#0d1219" stroke="#232932"/>';
    if (g.kind === "clean") s += gClean();
    else if (g.kind === "deposit") s += gDeposit(c, g.h, g.env);
    else if (g.kind === "monolayer") s += gMono(c, g.env);
    else if (g.kind === "crystal") s += gCrystal(c, g.env);
    else if (g.kind === "adsorb") s += gAdsorb(c, g.env);
    else if (g.kind === "atomic") s += gAtomic(c, g.env);
    else if (g.kind === "scribe") s += gScribe();
    else if (g.kind === "laminate") s += gLami();
    s += miniStack(i);
    s += growCaptions(i);
    return s;
  }

  /* ---------------------------------------------------------
     QC 质量分析：因果图 / 排列图 / 控制要点
     --------------------------------------------------------- */
  var BONE = [
    { spine: ["FTO 基底状态", "方阻均匀 · 表面洁净", "浸润良好"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["玻璃厚度与平整度", "FTO 镀层质量"] },
        { n: "设备", c: "#5b93d6", it: ["超声频率与功率", "UV-O₃ 灯管衰减"] },
        { n: "工艺", c: "#f2b230", it: ["清洗时长与顺序", "活化 15–30 min"] },
        { n: "环境", c: "#6fbf73", it: ["洁净度与搬运", "存放 < 30 min"] }
      ] },
    { spine: ["NiOx 膜层质量", "Ni³⁺/Ni²⁺ 比例 · 致密度", "厚度均匀性"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["靶材纯度与中毒", "O₂ 气体纯度"] },
        { n: "设备", c: "#5b93d6", it: ["溅射功率与靶基距", "基板偏压与传动"] },
        { n: "工艺", c: "#f2b230", it: ["氧分压 O₂", "基板温度与退火"] },
        { n: "环境", c: "#6fbf73", it: ["腔体本底真空", "暴露与传递时间"] }
      ] },
    { spine: ["SAM 覆盖质量", "单层性 · 覆盖均匀", "功函数调制"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["分子种类（2PACz 类）", "溶剂与纯度"] },
        { n: "设备", c: "#5b93d6", it: ["模具间隙与泵速", "涂布平台精度"] },
        { n: "工艺", c: "#f2b230", it: ["浓度 0.5–2 mM", "基板温度与冲洗"] },
        { n: "环境", c: "#6fbf73", it: ["车间湿度", "洁净度与静置时间"] }
      ] },
    { spine: ["钙钛矿膜层质量", "晶粒尺寸 · 致密度", "相纯度"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["Cs / FA / MA 组分", "添加剂与溶剂配比"] },
        { n: "设备", c: "#5b93d6", it: ["模具间隙与泵速", "风刀与真空闪蒸"] },
        { n: "工艺", c: "#f2b230", it: ["涂布速度与湿膜厚度", "干燥速率与退火"] },
        { n: "环境", c: "#6fbf73", it: ["气氛湿度与温度", "车间洁净度"] }
      ] },
    { spine: ["钝化层质量", "覆盖度 · 膜厚", "吸附稳定性"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["钝化剂种类与浓度", "溶剂：不溶下层"] },
        { n: "设备", c: "#5b93d6", it: ["涂布量控制精度", "热台温度均匀性"] },
        { n: "工艺", c: "#f2b230", it: ["极稀浓度 0.5–5 mg/mL", "退火 80–100 °C"] },
        { n: "环境", c: "#6fbf73", it: ["溶剂气氛", "暴露时间"] }
      ] },
    { spine: ["C60 膜层质量", "致密性 · 界面缺陷", "电子迁移率"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["C60 纯度", "坩埚与挡板状态"] },
        { n: "设备", c: "#5b93d6", it: ["蒸发源与晶振", "基板旋转"] },
        { n: "工艺", c: "#f2b230", it: ["蒸镀速率 0.2–1 Å/s", "膜厚 20–40 nm"] },
        { n: "环境", c: "#6fbf73", it: ["本底真空 < 5×10⁻⁶ Torr", "水氧残留"] }
      ] },
    { spine: ["SnOx 阻挡层质量", "连续性 · 致密度", "厚度精度"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["TDMASn 纯度", "H₂O / O₃ 源"] },
        { n: "设备", c: "#5b93d6", it: ["脉冲阀与腔体", "载气流量"] },
        { n: "工艺", c: "#f2b230", it: ["温度 80–120 °C", "脉冲 / 吹扫与循环数"] },
        { n: "环境", c: "#6fbf73", it: ["腔体真空", "前驱体残留"] }
      ] },
    { spine: ["ITO 背电极质量", "方阻 · 透光率", "厚度均匀性"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["ITO 靶成分", "O₂ 气体纯度"] },
        { n: "设备", c: "#5b93d6", it: ["溅射功率与靶基距", "基板传动与掩模"] },
        { n: "工艺", c: "#f2b230", it: ["氧分压", "沉积速率与膜厚"] },
        { n: "环境", c: "#6fbf73", it: ["腔体真空", "基板温度"] }
      ] },
    { spine: ["互连质量", "刻蚀深度 · 平行度", "死区宽度"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["叠层吸收特性", "FTO 与 ITO 阈值差异"] },
        { n: "设备", c: "#5b93d6", it: ["激光器与光斑", "对位与平台精度"] },
        { n: "工艺", c: "#f2b230", it: ["能量密度与脉宽", "间距与划线次数"] },
        { n: "环境", c: "#6fbf73", it: ["台面平整度", "洁净度与粉尘"] }
      ] },
    { spine: ["封装可靠性", "粘接致密 · 无气泡", "边缘密封完整"],
      branches: [
        { n: "材料", c: "#2fc0ae", it: ["POE 胶膜", "丁基橡胶与背玻璃"] },
        { n: "设备", c: "#5b93d6", it: ["层压机与真空系统", "压板平整度"] },
        { n: "工艺", c: "#f2b230", it: ["层压温度与时间", "真空保持与预压"] },
        { n: "环境", c: "#6fbf73", it: ["车间湿度", "除气与洁净度"] }
      ] }
  ];

  var QCW = [
    [{ s: "方阻雾度", w: 45, ctl: "来料抽检 + 缺陷图谱记录" }, { s: "清洗时长", w: 30, ctl: "超声频率/功率与时间点检" }, { s: "表面活化", w: 25, ctl: "UV-O₃ 时间记录 + 接触角抽检" }],
    [{ s: "氧分压", w: 40, ctl: "XPS 标定曲线 + 在线氧分压闭环" }, { s: "功率速度", w: 35, ctl: "膜厚仪抽检 + 靶基距定期复核" }, { s: "温度退火", w: 25, ctl: "热电偶闭环 + 退火炉点检" }],
    [{ s: "溶液浓度", w: 40, ctl: "配制记录 + UV-Vis 浓度抽检" }, { s: "涂布速度", w: 35, ctl: "速度-温度联动配方 + 首件确认" }, { s: "溶剂冲洗", w: 25, ctl: "冲洗流量与时间标准化" }],
    [{ s: "湿膜厚度", w: 35, ctl: "在线测厚 + 首件确认" }, { s: "干燥速率", w: 40, ctl: "风场/闪蒸参数点检 + SEM 抽检" }, { s: "退火工艺", w: 25, ctl: "热台温度均匀性测试" }],
    [{ s: "钝化浓度", w: 40, ctl: "浓度与涂布量记录 + XPS 膜厚标定" }, { s: "溶剂选择", w: 35, ctl: "溶解性与浸润性预试验" }, { s: "退火温度", w: 25, ctl: "热台温度点检 + EL 复检" }],
    [{ s: "蒸镀速率", w: 40, ctl: "晶振实时监控 + 速率闭环" }, { s: "本底真空", w: 35, ctl: "真空计记录 + 抽气曲线点检" }, { s: "膜厚", w: 25, ctl: "晶振 + 台阶仪抽检" }],
    [{ s: "工艺温度", w: 40, ctl: "腔体温度闭环（硬上限 120 °C）" }, { s: "脉冲吹扫", w: 35, ctl: "时序点检 + TEM 抽检连续性" }, { s: "循环数", w: 25, ctl: "循环数记录 + XPS 厚度确认" }],
    [{ s: "功率靶距", w: 40, ctl: "功率与靶基距参数固化 + 首件确认" }, { s: "氧分压", w: 35, ctl: "氧分压反馈 + 方阻与透光抽检" }, { s: "厚度均匀", w: 25, ctl: "面内方阻/厚度均匀性抽检" }],
    [{ s: "划线间距", w: 40, ctl: "间距与对位精度点检" }, { s: "能量密度", w: 35, ctl: "能量密度矩阵试验 + 截面 SEM" }, { s: "对准精度", w: 25, ctl: "视觉对位 + EL 成像复检" }],
    [{ s: "层压温度", w: 40, ctl: "层压温度曲线全程记录" }, { s: "真空预压", w: 30, ctl: "真空与预压曲线点检" }, { s: "边缘密封", w: 30, ctl: "密封外观 + 湿热老化验证" }]
  ];

  function boneSVG(i) {
    var b = BONE[i], s = "", Y = 128;
    var bx = [196, 196, 404, 404];
    s += '<svg class="qc-svg" viewBox="0 0 760 248" preserveAspectRatio="xMidYMid meet" role="img" aria-label="因果分析图">';
    s += '<line x1="26" y1="' + Y + '" x2="546" y2="' + Y + '" stroke="#3a4350" stroke-width="2"/>';
    s += '<path d="M546 ' + (Y - 6) + 'l13 6-13 6z" fill="#3a4350"/>';
    s += '<rect x="562" y="' + (Y - 36) + '" width="188" height="72" rx="8" fill="#10151c" stroke="#2fc0ae" stroke-opacity=".45"/>';
    s += '<text x="656" y="' + (Y - 15) + '" text-anchor="middle" ' + SANS + ' font-size="12" font-weight="700" fill="#e9edf2">' + b.spine[0] + "</text>";
    s += '<text x="656" y="' + (Y + 3) + '" text-anchor="middle" ' + SANS + ' font-size="9.5" fill="#a5afba">' + b.spine[1] + "</text>";
    s += '<text x="656" y="' + (Y + 19) + '" text-anchor="middle" ' + SANS + ' font-size="9.5" fill="#a5afba">' + b.spine[2] + "</text>";
    b.branches.forEach(function (br, k) {
      var up = k % 2 === 0, dir = up ? -1 : 1;
      var tipX = bx[k] - 66, tipY = Y + dir * 74;
      s += '<g class="bone">';
      s += '<line class="bone-line" x1="' + bx[k] + '" y1="' + Y + '" x2="' + tipX + '" y2="' + tipY +
        '" stroke="' + br.c + '" stroke-opacity=".5" stroke-width="1.6"/>';
      var ly = up ? tipY - 8 : tipY + 15;
      s += '<circle cx="' + (tipX - 4) + '" cy="' + (ly - 4) + '" r="3.5" fill="' + br.c + '"/>';
      s += '<text x="' + (tipX + 4) + '" y="' + ly + '" ' + SANS + ' font-size="12" font-weight="700" fill="' + br.c + '">' + br.n + "</text>";
      br.it.forEach(function (t, n) {
        var f = 0.34 + n * 0.26;
        s += '<text x="' + (bx[k] - 66 * f + 9) + '" y="' + (Y + dir * 74 * f + 4) + '" ' + SANS +
          ' font-size="9.5" fill="#a5afba">' + t + "</text>";
      });
      s += "</g>";
    });
    return s + "</svg>";
  }

  function paretoSVG(i) {
    var items = QCW[i].slice().sort(function (a, b) { return b.w - a.w; });
    var s = "", base = 186, top = 46, H = base - top, slot = 110, x0 = 14, bw = 62, cum = 0, pts = [];
    s += '<svg class="qc-svg" viewBox="0 0 360 248" preserveAspectRatio="xMidYMid meet" role="img" aria-label="影响权重排列图">';
    s += '<line x1="8" y1="' + (base - H * 0.8) + '" x2="352" y2="' + (base - H * 0.8) +
      '" stroke="#5b93d6" stroke-opacity=".35" stroke-dasharray="4 4"/>';
    s += '<text x="352" y="' + (base - H * 0.8 - 5) + '" text-anchor="end" ' + MONO + ' font-size="9" fill="#5b93d6">80% 关键少数</text>';
    items.forEach(function (it, k) {
      var h = it.w / 100 * H, x = x0 + k * slot + (slot - bw) / 2;
      s += '<rect x="' + x + '" y="' + (base - h) + '" width="' + bw + '" height="' + h + '" rx="3" fill="#f2b230" fill-opacity=".85"/>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (base - h - 6) + '" text-anchor="middle" ' + MONO + ' font-size="11" fill="#f2b230">' + it.w + "%</text>";
      s += '<text x="' + (x + bw / 2) + '" y="' + (base + 17) + '" text-anchor="middle" ' + SANS + ' font-size="10" fill="#a5afba">' + it.s + "</text>";
      cum += it.w;
      pts.push([x + bw / 2, base - cum / 100 * H]);
    });
    s += '<line x1="8" y1="' + base + '" x2="352" y2="' + base + '" stroke="#333c48"/>';
    s += '<polyline points="' + pts.map(function (p) { return p[0] + "," + p[1].toFixed(1); }).join(" ") +
      '" fill="none" stroke="#5b93d6" stroke-width="2"/>';
    pts.forEach(function (p) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1].toFixed(1) + '" r="3.4" fill="#5b93d6"/>';
    });
    s += '<text x="8" y="24" ' + SANS + ' font-size="10" fill="#6d7885">影响权重（相对示意）</text>';
    s += '<line x1="8" y1="36" x2="26" y2="36" stroke="#5b93d6" stroke-width="2"/>';
    s += '<text x="32" y="39" ' + SANS + ' font-size="10" fill="#6d7885">累计占比</text>';
    s += '<rect x="112" y="30" width="12" height="9" rx="2" fill="#f2b230" fill-opacity=".85"/>';
    s += '<text x="130" y="39" ' + SANS + ' font-size="10" fill="#6d7885">单因素占比</text>';
    return s + "</svg>";
  }

  function renderQC(i) {
    var items = IMPACT[i].map(function (r, k) {
      var w = QCW[i][k];
      return '<div class="qc-item">' +
        '<div class="qc-ihead"><span class="qc-dotb"></span><b>' + r.p + "</b>" +
        '<span class="qc-pill">' + r.perf.replace(/↑/g, '<i class="up">↑</i>') + "</span></div>" +
        '<div class="qc-wbar"><i style="width:' + w.w + '%"></i><b>' + w.w + "%</b></div>" +
        '<div class="qc-line"><span>窗口</span>' + r.pv + "</div>" +
        '<div class="qc-line"><span>质量</span>' + r.q + " · " + r.qv + "</div>" +
        '<div class="qc-line ctl"><span>管控</span>' + w.ctl + "</div>" +
        '<div class="qc-line risk"><span>超限</span>' + r.risk + "</div>" +
      "</div>";
    }).join("");
    $("#qcPanel").innerHTML =
      '<div class="qc-head"><span class="eyebrow">QC 质量分析 · 参数 → 膜层质量 → 器件性能</span>' +
        '<span class="qc-legend"><i style="background:#2fc0ae"></i>材料<i style="background:#5b93d6"></i>设备' +
        '<i style="background:#f2b230"></i>工艺<i style="background:#6fbf73"></i>环境</span></div>' +
      '<div class="qc-chain" aria-hidden="true">' +
        '<span class="qc-node p">输入参数</span><i>→</i>' +
        '<span class="qc-node q">膜层质量</span><i>→</i>' +
        '<span class="qc-node f">器件性能</span>' +
        '<span class="qc-chain-note">先用因果图定位主因，再用权重排列图确定优先管控顺序</span>' +
      "</div>" +
      '<div class="qc-block"><div class="qc-cap"><b>因果分析</b><span>哪些因素通过什么路径影响膜层质量</span></div>' +
        boneSVG(i) +
        '<p class="qc-foot">权重为工艺经验的相对示意值，用于说明主次关系，不代表实测统计结果。</p></div>' +
      '<div class="qc-mid">' +
        '<div class="qc-block"><div class="qc-cap"><b>影响权重</b><span>占比多少</span></div>' + paretoSVG(i) + "</div>" +
        '<div class="qc-block"><div class="qc-cap"><b>控制要点</b><span>如何控制、超限会怎样</span></div>' +
          '<div class="qc-items">' + items + "</div></div>" +
      "</div>";
  }

  /* ---------------------------------------------------------
     画布热区：悬停或点击部件查看说明
     --------------------------------------------------------- */
  var PARTS = [
    [
      { x: 84, y: 94, w: 188, h: 142, name: "多槽超声清洗", desc: "40 kHz 超声，各槽约 15 min，去除颗粒、油污与有机残留。" },
      { x: 354, y: 94, w: 130, h: 132, name: "UV-O₃ 表面活化", desc: "15–30 min 紫外臭氧处理，提高表面能，保证 NiOx 与钙钛矿铺展。" },
      { x: 526, y: 148, w: 122, h: 64, name: "来料方阻抽检", desc: "四探针测量方阻 7–15 Ω/sq 与雾度，是组件良率的第一道关口。" }
    ],
    [
      { x: 226, y: 80, w: 268, h: 28, name: "基板（FTO 面朝下）", desc: "基板匀速通过溅射区，膜厚由通过速度与溅射功率共同决定。" },
      { x: 236, y: 126, w: 248, h: 42, name: "等离子体区", desc: "Ar⁺ 轰击靶材，溅射出的靶原子沉积到基板形成 NiOx 薄膜。" },
      { x: 250, y: 166, w: 220, h: 32, name: "Ni 靶材", desc: "靶材纯度与是否中毒直接影响膜层化学计量比与导电性。" },
      { x: 594, y: 90, w: 104, h: 100, name: "工艺参数面板", desc: "功率、氧分压、基板温度是 NiOx 成膜的三个主控旋钮。" }
    ],
    [
      { x: 212, y: 86, w: 120, h: 62, name: "狭缝模具", desc: "泵速与模具间隙决定溶液挤出量，进而决定湿膜厚度。" },
      { x: 184, y: 150, w: 112, h: 36, name: "化学吸附锚定", desc: "SAM 分子一端锚定 NiOx 表面，形成单分子层并调节功函数。" },
      { x: 300, y: 160, w: 150, h: 32, name: "SAM 溶液湿膜", desc: "浓度 0.5–2 mM，涂布速度需与干燥速率匹配，避免咖啡环。" },
      { x: 96, y: 190, w: 70, h: 26, name: "基板移动", desc: "基板匀速通过模具，移动速度与泵速联动决定涂布量。" }
    ],
    [
      { x: 212, y: 86, w: 120, h: 62, name: "狭缝模具", desc: "泵速与模具间隙共同决定湿膜厚度，需先建立工艺窗口。" },
      { x: 340, y: 110, w: 160, h: 38, name: "气流辅助干燥", desc: "风场整形抑制咖啡环与边缘效应，比调整配方更先要调稳。" },
      { x: 436, y: 154, w: 206, h: 44, name: "成核与退火区", desc: "成核密度由干燥速率决定，100–150 °C 退火完成结晶。" },
      { x: 246, y: 162, w: 180, h: 30, name: "钙钛矿湿膜", desc: "干膜 400–800 nm，厚度与均匀性由湿膜量决定。" }
    ],
    [
      { x: 212, y: 86, w: 120, h: 62, name: "狭缝模具", desc: "狭缝涂布极稀溶液，涂布量需精确控制以获得近单层薄膜。" },
      { x: 246, y: 162, w: 190, h: 30, name: "钝化液薄层", desc: "目标膜厚 1–20 nm，溶剂必须不溶解下层钙钛矿。" },
      { x: 440, y: 160, w: 160, h: 44, name: "低温干燥", desc: "80–100 °C 去除溶剂；温度过高会让钝化层分解失效。" },
      { x: 96, y: 190, w: 70, h: 26, name: "基板移动", desc: "基板匀速通过，速度与涂布量共同决定钝化层厚度。" }
    ],
    [
      { x: 236, y: 82, w: 248, h: 46, name: "待镀基板", desc: "基板旋转保证厚度与界面均匀，基板不额外加热。" },
      { x: 250, y: 140, w: 220, h: 36, name: "C60 分子束", desc: "本底真空优于 5×10⁻⁶ Torr，减少水氧掺杂导致的电子陷阱。" },
      { x: 318, y: 182, w: 84, h: 34, name: "加热坩埚", desc: "C60 升华速率控制在 0.2–1 Å/s，预熔可稳定初始沉积速率。" },
      { x: 564, y: 146, w: 70, h: 52, name: "晶振监控 QCM", desc: "实时监控厚度与速率，构成蒸镀闭环控制。" }
    ],
    [
      { x: 226, y: 82, w: 268, h: 32, name: "C60 表面", desc: "ALD 在 C60 上低温生长，工艺温度硬上限 120 °C。" },
      { x: 238, y: 112, w: 244, h: 44, name: "逐层生长膜", desc: "每个循环约 0.15 nm，长到 5–20 nm 形成致密阻挡层。" },
      { x: 250, y: 182, w: 220, h: 26, name: "前驱体脉冲", desc: "TDMASn 与 H₂O / O₃ 交替脉冲，每一步吹扫都必须充分。" },
      { x: 600, y: 100, w: 80, h: 80, name: "循环 × N", desc: "自限性表面反应，循环数直接决定膜厚与连续性。" }
    ],
    [
      { x: 226, y: 80, w: 268, h: 28, name: "基板（膜面朝下）", desc: "室温溅射，避免高温损伤下层 C60 与 SnOx。" },
      { x: 236, y: 126, w: 248, h: 42, name: "等离子体区", desc: "高能粒子可能损伤下层，需要低功率与大靶基距配合。" },
      { x: 250, y: 166, w: 220, h: 32, name: "ITO 靶材", desc: "氧分压同时影响方阻与透光率，需要在两者之间取平衡。" },
      { x: 594, y: 90, w: 104, h: 100, name: "工艺参数面板", desc: "功率、靶基距、氧分压是 ITO 成膜的关键取舍参数。" }
    ],
    [
      { x: 332, y: 70, w: 96, h: 92, name: "激光头", desc: "532 / 1064 nm 纳秒或皮秒激光，能量密度需针对叠层优化。" },
      { x: 94, y: 160, w: 444, h: 38, name: "P1 / P2 / P3 划线", desc: "P1 只断 FTO、P2 刻穿至 FTO、P3 只断 ITO 背电极。" },
      { x: 214, y: 204, w: 204, h: 24, name: "死区", desc: "P1–P3 间距 300–600 µm，不发电，直接决定几何填充因子。" },
      { x: 538, y: 82, w: 78, h: 76, name: "热影响区", desc: "控制熔渣与微裂纹，避免刻蚀边缘出现局部漏电。" }
    ],
    [
      { x: 94, y: 66, w: 238, h: 60, name: "真空层压", desc: "前玻璃 / POE / 器件 / POE / 背玻璃叠合，120–150 °C 真空层压。" },
      { x: 94, y: 126, w: 238, h: 58, name: "叠层与边缘密封", desc: "丁基橡胶加边框双重密封，阻断水汽与碘化物侵入通道。" },
      { x: 466, y: 86, w: 228, h: 130, name: "I–V / MPP 追踪", desc: "层压后完成 I–V、电致发光与 85/85 湿热老化验证。" }
    ]
  ];

  var GROW_HOT = [
    { x: 40, y: 294, w: 276, h: 204, name: "膜层生长特写", desc: "本步膜层的完整生长过程：成核、生长、合并、致密化，循环演示。" },
    { x: 330, y: 294, w: 146, h: 204, name: "全叠层状态", desc: "实色为本步之前已生长的膜层，琥珀描边标记本步新增的那一层。" },
    { x: 486, y: 294, w: 274, h: 204, name: "阶段与关键读数", desc: "四个生长阶段与关键工艺读数，可用下方进度条拖动回看任意时刻。" }
  ];

  function hotLayer(i) {
    var all = (PARTS[i] || []).concat(GROW_HOT);
    return '<g class="hot-layer">' + all.map(function (p) {
      return '<rect class="hot" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h +
        '" rx="6" fill="none" tabindex="0" role="button" aria-label="' + p.name + "：" + p.desc +
        '" data-name="' + p.name + '" data-desc="' + p.desc + '"/>';
    }).join("") + "</g>";
  }

  var pinnedHot = null;

  function hideTip() {
    var t = $("#canvasTip");
    if (t) { t.hidden = true; t.classList.remove("on"); }
  }

  function showTip(el) {
    var fig = $("#stageCanvas"), tip = $("#canvasTip");
    if (!fig || !tip) return;
    tip.innerHTML = "<b>" + el.getAttribute("data-name") + "</b><span>" + el.getAttribute("data-desc") + "</span>";
    tip.hidden = false;
    var fr = fig.getBoundingClientRect(), r = el.getBoundingClientRect();
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var cx = r.left - fr.left + r.width / 2;
    var top = r.top - fr.top - th - 10;
    if (top < 8) top = Math.min(fr.height - th - 8, r.bottom - fr.top + 10);
    tip.style.left = Math.max(8, Math.min(fr.width - tw - 8, cx - tw / 2)) + "px";
    tip.style.top = Math.max(8, top) + "px";
    tip.classList.add("on");
    var hint = $(".canvas-hint");
    if (hint) hint.classList.add("off");
  }

  function bindHots() {
    var svg = $("#stageCanvas svg");
    if (!svg) return;
    pinnedHot = null;
    hideTip();
    function toggleHot(h) {
      if (pinnedHot === h) {
        pinnedHot = null; h.classList.remove("is-open"); hideTip(); return;
      }
      if (pinnedHot) pinnedHot.classList.remove("is-open");
      pinnedHot = h; h.classList.add("is-open"); showTip(h);
    }
    $$(".hot", svg).forEach(function (h) {
      h.addEventListener("mouseenter", function () { if (!pinnedHot) showTip(h); });
      h.addEventListener("mouseleave", function () { if (!pinnedHot) hideTip(); });
      h.addEventListener("click", function (e) {
        e.stopPropagation();
        toggleHot(h);
      });
      h.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault(); e.stopPropagation(); toggleHot(h);
        }
      });
    });
    svg.addEventListener("click", function () {
      if (pinnedHot) { pinnedHot.classList.remove("is-open"); pinnedHot = null; hideTip(); }
    });
  }

  /* ---------------------------------------------------------
     动画播放器：进度条可拖动
     --------------------------------------------------------- */
  var CYCLE = 7.6;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ply = { on: true, t: 0, mark: 0, raf: 0, scrubbing: false };

  function stageSvg() { return $("#stageCanvas svg"); }

  function hexA(hex, a) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return "rgba(47,192,174," + a + ")";
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  function stageGlow(i) {
    var st = $(".stage"), g = GROW[i];
    if (!st || !g) return;
    var c = g.c || layerColor(g.target) || "#2fc0ae";
    st.style.setProperty("--stage-glow", hexA(c, .11));
    st.style.setProperty("--stage-glow-2", hexA(c, .05));
  }

  function paintPlayer() {
    var g = GROW[current];
    var k = Math.min(3, Math.floor(ply.t / (CYCLE / 4)));
    var ph = $("#playPhase");
    if (ph) ph.textContent = (g.phases[k] || "");
    var tm = $("#playTime");
    if (tm) tm.textContent = ply.t.toFixed(1) + "s / " + CYCLE.toFixed(1) + "s";
    var sc = $("#scrub");
    if (sc && !ply.scrubbing) sc.value = Math.round(ply.t * 100);
  }

  function setPaused(p) {
    ply.on = !p;
    var s = stageSvg();
    if (s) s.classList.toggle("is-paused", p);
    var pl = $("#player");
    if (pl) pl.classList.toggle("is-paused", p);
    var btn = $("#playBtn");
    if (btn) btn.setAttribute("aria-label", p ? "播放动画" : "暂停动画");
    ply.mark = performance.now();
  }

  function animatedParts(svg) {
    return $$("*", svg).filter(function (el) {
      var name = getComputedStyle(el).animationName;
      return name && name !== "none";
    });
  }

  function scrubTo(t) {
    var s = stageSvg();
    if (!s) return;
    s.classList.add("is-scrub");
    ply.scrubbing = true;
    animatedParts(s).forEach(function (el) {
      if (el.dataset.adel === undefined) el.dataset.adel = el.style.animationDelay || "";
      var d = parseFloat(getComputedStyle(el).animationDuration);
      if (!isFinite(d) || d <= 0) d = CYCLE;
      var local = ((t % d) + d) % d;
      el.style.animationDelay = (-local).toFixed(3) + "s";
    });
  }

  function releaseScrub() {
    var s = stageSvg();
    if (s) s.classList.remove("is-scrub");
    ply.scrubbing = false;
  }

  function clearScrub(s) {
    if (!s) return;
    animatedParts(s).forEach(function (el) {
      if (el.dataset.adel === undefined) return;
      if (el.dataset.adel) el.style.animationDelay = el.dataset.adel;
      else el.style.removeProperty("animation-delay");
      delete el.dataset.adel;
    });
    s.classList.remove("is-scrub");
    ply.scrubbing = false;
  }

  function resetPlayer() {
    ply.on = true;
    ply.t = 0;
    ply.mark = performance.now();
    var s = stageSvg();
    if (s) { clearScrub(s); s.classList.remove("is-paused"); }
    var pl = $("#player");
    if (pl) pl.classList.remove("is-paused");
    var btn = $("#playBtn");
    if (btn) btn.setAttribute("aria-label", "暂停动画");
    paintPlayer();
    if (reduceMotion) setPaused(true);
  }

  function tickPlayer() {
    var now = performance.now();
    if (ply.on && !ply.scrubbing) {
      ply.t = (ply.t + (now - ply.mark) / 1000) % CYCLE;
      paintPlayer();
    }
    ply.mark = now;
    ply.raf = requestAnimationFrame(tickPlayer);
  }

  /* ---------------------------------------------------------
     SVG 场景构件
     --------------------------------------------------------- */
  var MONO = 'font-family="ui-monospace,monospace"';

  function label(x, y, t, fill, size, anchor) {
    return '<text x="' + x + '" y="' + y + '" ' + MONO + ' font-size="' + (size || 11) + '" ' +
      'fill="' + (fill || "#8b95a1") + '" letter-spacing="1.4" text-anchor="' + (anchor || "start") + '">' + t + "</text>";
  }
  function scrub(t) {
    return '<text x="380" y="26" text-anchor="middle" ' + MONO + ' font-size="11.5" fill="#f2b230" letter-spacing="2.2">' + t + "</text>";
  }
  function bench() {
    return '<line x1="60" y1="228" x2="700" y2="228" stroke="#232932"/>';
  }

  /* 狭缝涂布：SAM / PVK / 钝化 共用 */
  function slotDie(c, opts) {
    opts = opts || {};
    var s = scrub(opts.title || "SLOT-DIE COATING");
    s += bench();
    s += '<rect x="150" y="188" width="420" height="16" rx="4" fill="#242c37" stroke="#3a4350"/>';
    s += '<rect x="160" y="176" width="400" height="12" rx="3" fill="#3f8a95" fill-opacity=".55"/>';
    s += '<path class="anim-dash" d="M120 202h30" stroke="#3a4350" stroke-width="1.4"/>';
    s += '<path d="M146 197l8 5-8 5" fill="none" stroke="#3a4350" stroke-width="1.4"/>';
    s += label(104, 222, opts.dir || "基板移动", "#6d7885", 10.5, "start");

    // 模具
    s += '<path d="M214 96h116v34h-116z" fill="#1b2029" stroke="#4a5460"/>';
    s += '<path d="M258 130h28v16h-28z" fill="#1b2029" stroke="#4a5460"/>';
    s += '<rect x="222" y="88" width="100" height="8" rx="3" fill="#333c48"/>';
    // 挤出液膜
    s += '<path class="anim-pulse" d="M272 146v28" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    s += '<rect class="anim-pulse" x="248" y="170" width="48" height="8" rx="4" fill="' + c + '" fill-opacity=".55"/>';
    // 湿膜
    s += '<rect class="anim-pulse" x="272" y="168" width="164" height="10" rx="5" fill="' + c + '" fill-opacity=".35"/>';
    // 已干燥区域
    if (opts.grain) {
      var gr = ["#e0a53f", "#f0c46a", "#d2507a", "#e0934a"];
      for (var gx = 0; gx < 9; gx++) {
        for (var gy = 0; gy < 2; gy++) {
          var jx = ((gx * 37) % 7) - 3, jy = ((gx * 53 + gy * 11) % 5) - 2;
          s += '<polygon points="' +
            (446 + gx * 21 + jx) + "," + (174 + gy * 7 + jy) + " " +
            (456 + gx * 21 + jx) + "," + (171 + gy * 7 + jy) + " " +
            (463 + gx * 21 + jx) + "," + (177 + gy * 7 + jy) + " " +
            (454 + gx * 21 + jx) + "," + (181 + gy * 7 + jy) + '" ' +
            'fill="' + gr[gx % gr.length] + '" fill-opacity=".' + (45 + gy * 25) + '"/>';
        }
      }
      for (var h = 0; h < 4; h++) {
        s += '<path class="anim-heat" d="M' + (452 + h * 46) + ' 164c5-9-5-14 0-24" stroke="#f2b230" ' +
             'stroke-width="1.8" fill="none" stroke-linecap="round" style="animation-delay:' + (h * .2) + 's"/>';
      }
      s += label(600, 246, opts.anneal || "干燥 + 退火", "#6d7885", 10.5, "middle");
    }
    if (opts.wind) {
      for (var k = 0; k < 4; k++) {
        s += '<path class="anim-dash" d="M' + (352 + k * 34) + ' 132h58" stroke="#7fb6f0" stroke-opacity=".5" ' +
             'stroke-width="1.6" style="animation-delay:' + (k * .2) + 's"/>';
      }
      s += label(420, 120, opts.wind, "#7fb6f0", 10.5, "middle");
    }
    if (opts.molecule) {
      for (var m = 0; m < 7; m++) {
        var mx = 190 + m * 22;
        s += '<path d="M' + mx + ' 176v-7" stroke="' + c + '" stroke-width="1.4"/>';
        s += '<circle cx="' + mx + '" cy="166" r="2.6" fill="' + c + '"/>';
        s += '<path d="M' + (mx - 3) + ' 160l3-3 3 3" fill="none" stroke="' + c + '" stroke-width="1.2"/>';
      }
      s += label(196, 152, "单分子层锚定", c, 10.5, "start");
    }
    s += label(272, 246, opts.note || "", "#6d7885", 10.5, "middle");
    return s;
  }

  /* 磁控溅射：NiOx / ITO 共用 */
  function sputter(c, target, opts) {
    opts = opts || {};
    var s = scrub(opts.title || "MAGNETRON SPUTTERING · PVD");
    s += bench();
    s += '<rect x="150" y="58" width="420" height="164" rx="10" fill="#10151c" stroke="#2b3340"/>';
    // 基板
    s += '<rect x="228" y="84" width="264" height="16" rx="3" fill="#3f8a95" fill-opacity=".5" stroke="#2fc0ae" stroke-opacity=".6"/>';
    s += label(360, 74, "基板（FTO 面朝下）", "#6d7885", 10.5, "middle");
    // 等离子体
    s += '<rect class="anim-pulse" x="238" y="130" width="244" height="34" rx="8" fill="' + c + '" fill-opacity=".16"/>';
    s += '<rect class="anim-pulse" x="262" y="138" width="196" height="18" rx="6" fill="' + c + '" fill-opacity=".3" style="animation-delay:.4s"/>';
    // 靶材
    s += '<rect x="252" y="176" width="216" height="18" rx="4" fill="#242c37" stroke="#4a5460"/>';
    s += '<rect x="268" y="170" width="184" height="8" rx="3" fill="' + c + '" fill-opacity=".75"/>';
    s += '<text x="360" y="189" text-anchor="middle" ' + MONO + ' font-size="9.5" fill="#8b95a1">' + target + " 靶</text>";
    // 粒子
    for (var i = 0; i < 14; i++) {
      var px2 = 262 + (i * 61) % 196;
      s += '<circle class="anim-rise anim-rise-' + (i % 3 + 1) + '" cx="' + px2 + '" cy="' + (166 - (i % 3) * 5) + '" r="' + (1.6 + (i % 3) * .6) + '" ' +
           'fill="' + c + '" fill-opacity=".7" style="animation-delay:' + (i * .12).toFixed(2) + 's"/>';
    }
    s += label(360, 210, "Ar⁺ 轰击 · 靶材原子溅射沉积", "#6d7885", 10.5, "middle");
    s += label(360, 246, opts.note || "", "#6d7885", 10.5, "middle");
    // 参数侧栏
    s += '<rect x="596" y="92" width="100" height="96" rx="6" fill="#1b2029" stroke="#333c48"/>';
    (opts.readout || []).forEach(function (r, i2) {
      s += '<text x="608" y="' + (116 + i2 * 22) + '" ' + MONO + ' font-size="9.5" fill="#8b95a1">' + r + "</text>";
    });
    return s;
  }

  /* ALD */
  function ald(c) {
    var s = scrub("ATOMIC LAYER DEPOSITION · SnOx");
    s += bench();
    s += '<rect x="150" y="58" width="420" height="164" rx="10" fill="#10151c" stroke="#2b3340"/>';
    s += '<rect x="228" y="86" width="264" height="16" rx="3" fill="#3f8a95" fill-opacity=".45"/>';
    s += '<rect x="228" y="102" width="264" height="9" rx="2" fill="#c14a72" fill-opacity=".45"/>';
    s += label(360, 76, "C60 / 钙钛矿 表面", "#6d7885", 10.5, "middle");
    // 逐层生长
    for (var i = 0; i < 5; i++) {
      var on = i < 3;
      s += '<rect class="anim-pulse" x="240" y="' + (116 + i * 7) + '" width="240" height="6" rx="3" ' +
           'fill="' + c + '" fill-opacity="' + (on ? .7 : .2) + '" style="animation-delay:' + (i * .28).toFixed(2) + 's"/>';
    }
    // 前驱体脉冲
    for (var k = 0; k < 10; k++) {
      var kx = 250 + (k * 73) % 220;
      s += '<circle class="anim-rise anim-rise-' + (k % 3 + 1) + '" cx="' + kx + '" cy="' + (196 - (k % 3) * 6) + '" r="2.2" ' +
           'fill="' + (k % 2 ? "#f2b230" : "#7fb6f0") + '" fill-opacity=".75" style="animation-delay:' + (k * .16).toFixed(2) + 's"/>';
    }
    s += '<rect x="252" y="186" width="216" height="14" rx="4" fill="#242c37" stroke="#4a5460"/>';
    s += label(360, 214, "TDMASn 与 H₂O / O₃ 交替脉冲", "#6d7885", 10.5, "middle");
    // 循环标识
    s += '<g class="anim-spin" style="transform-origin:640px 140px">';
    s += '<path d="M640 108a32 32 0 1 1-22 10" fill="none" stroke="' + c + '" stroke-opacity=".6" stroke-width="1.8"/>';
    s += "</g>";
    s += '<path d="M614 112l6 6-8 2z" fill="' + c + '" fill-opacity=".7"/>';
    s += label(640, 196, "循环 × N", "#6d7885", 10.5, "middle");
    s += label(360, 246, "低温 80–120 °C · 5–20 nm", "#6d7885", 10.5, "middle");
    return s;
  }

  /* 蒸镀 */
  function evap(c) {
    var s = scrub("THERMAL EVAPORATION · C60");
    s += bench();
    s += '<rect x="176" y="56" width="368" height="172" rx="10" fill="#10151c" stroke="#2b3340"/>';
    s += '<rect x="238" y="86" width="244" height="15" rx="3" fill="#3f8a95" fill-opacity=".4"/>';
    s += '<rect x="238" y="101" width="244" height="9" rx="2" fill="#c14a72" fill-opacity=".45"/>';
    s += '<rect x="238" y="110" width="244" height="7" rx="2" fill="' + c + '" fill-opacity=".5"/>';
    s += label(360, 74, "待镀基板（旋转）", "#6d7885", 10.5, "middle");
    for (var i = 0; i < 20; i++) {
      var sx = 252 + (i * 71) % 216;
      s += '<circle class="anim-rise anim-rise-' + (i % 3 + 1) + '" cx="' + sx + '" cy="' + (184 - (i % 4) * 5) + '" r="' + (1.6 + (i % 3) * .7) + '" ' +
           'fill="#dfe6ee" fill-opacity=".' + (35 + (i % 4) * 12) + '" style="animation-delay:' + (i * .11).toFixed(2) + 's"/>';
    }
    s += '<path d="M322 186h76l-14 26h-48z" fill="#242c37" stroke="#4a5460"/>';
    s += '<ellipse class="anim-pulse" cx="360" cy="186" rx="38" ry="5" fill="#f2b230" fill-opacity=".7"/>';
    s += '<path d="M330 214c-6 8 6 12 0 20M360 214c-6 8 6 12 0 20M390 214c-6 8 6 12 0 20" ' +
         'stroke="#f2b230" stroke-opacity=".5" stroke-width="1.6" fill="none" class="anim-heat"/>';
    s += label(360, 250, "坩埚加热 · 0.2–1 Å/s", "#6d7885", 10.5, "middle");
    s += '<rect x="566" y="150" width="66" height="26" rx="5" fill="#1b2029" stroke="#333c48"/>';
    s += '<text x="599" y="167" text-anchor="middle" font-size="10" fill="#2fc0ae" font-family="ui-monospace,monospace">QCM</text>';
    s += label(599, 196, "厚度实时监控", "#6d7885", 10.5, "middle");
    return s;
  }

  /* 激光划线 */
  function laser() {
    var s = scrub("LASER SCRIBING · P1 / P2 / P3");
    s += bench();
    s += '<rect x="96" y="176" width="440" height="18" rx="4" fill="#242c37" stroke="#3a4350"/>';
    s += '<rect x="120" y="164" width="392" height="14" rx="3" fill="#c14a72" fill-opacity=".5"/>';
    s += '<rect x="120" y="178" width="392" height="6" rx="2" fill="#c3cbd4" fill-opacity=".6"/>';
    s += '<g class="anim-scan">';
    s += '<rect x="336" y="72" width="88" height="42" rx="6" fill="#1b2029" stroke="#f2b230" stroke-opacity=".55"/>';
    s += '<path d="M380 114v40" stroke="#f2b230" stroke-width="2.4"/>';
    s += '<path d="M380 114v40" stroke="#ffe9a8" stroke-width="1" stroke-opacity=".85"/>';
    s += '<circle cx="380" cy="156" r="4.5" fill="#f2b230"/>';
    s += "</g>";
    [0, 1, 2].forEach(function (i) {
      var x = 220 + i * 96;
      s += '<line x1="' + x + '" y1="164" x2="' + x + '" y2="184" stroke="#0b0d10" stroke-width="3"/>';
      s += '<text x="' + x + '" y="204" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" fill="#f2b230">P' + (i + 1) + "</text>";
      s += '<line class="anim-pulse" x1="' + x + '" y1="150" x2="' + x + '" y2="164" stroke="#f2b230" stroke-width="1.4" style="animation-delay:' + (i * .3) + 's"/>';
    });
    s += '<path d="M220 214h192" stroke="#e2704f" stroke-width="1.2"/>';
    s += '<path d="M220 210v8M412 210v8" stroke="#e2704f" stroke-width="1.2"/>';
    s += label(316, 246, "死区 300–600 µm", "#e2704f", 10.5, "middle");
    s += '<g transform="translate(576,120)">';
    s += '<circle r="34" fill="none" stroke="#333c48" stroke-dasharray="4 4"/>';
    s += '<circle class="anim-pulse" r="20" fill="#f2b230" fill-opacity=".12" stroke="#f2b230" stroke-opacity=".5"/>';
    s += '<circle r="6" fill="#f2b230"/>';
    s += '<text y="58" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9.5" fill="#6d7885">热影响区</text>';
    s += "</g>";
    s += label(576, 246, "532 / 1064 nm · ns 或 ps", "#6d7885", 10.5, "middle");
    return s;
  }

  /* 封装与测试 */
  function encap() {
    var s = scrub("VACUUM LAMINATION → I-V / EL TEST");
    s += bench();
    var ly = [
      { y: 96, h: 14, c: "#8fdcd2", o: .22, t: "前玻璃" },
      { y: 112, h: 12, c: "#f2b230", o: .5, t: "POE" },
      { y: 126, h: 16, c: "#c14a72", o: .6, t: "器件" },
      { y: 144, h: 12, c: "#f2b230", o: .5, t: "POE" },
      { y: 158, h: 14, c: "#8fdcd2", o: .22, t: "背玻璃" }
    ];
    ly.forEach(function (L) {
      s += '<rect x="112" y="' + L.y + '" width="200" height="' + L.h + '" rx="3" fill="' + L.c + '" fill-opacity="' + L.o + '"/>';
      s += '<text x="324" y="' + (L.y + L.h - 3) + '" font-family="ui-monospace,monospace" font-size="9" fill="#6d7885">' + L.t + "</text>";
    });
    s += '<rect class="anim-heat" x="96" y="70" width="232" height="18" rx="5" fill="#242c37" stroke="#4a5460"/>';
    s += '<path class="anim-heat" d="M150 92v6M212 92v6M274 92v6" stroke="#f2b230" stroke-width="2"/>';
    s += label(212, 246, "120–150 °C · 10–20 min", "#6d7885", 10.5, "middle");
    s += '<rect x="112" y="96" width="10" height="76" rx="3" fill="#e2704f" fill-opacity=".55"/>';
    s += '<rect x="302" y="96" width="10" height="76" rx="3" fill="#e2704f" fill-opacity=".55"/>';
    s += label(212, 190, "丁基橡胶边缘密封", "#e2704f", 10.5, "middle");
    s += '<path d="M470 196h200M490 210V92" stroke="#333c48" stroke-width="1.2"/>';
    s += '<path d="M490 100c46 2 74 16 92 40s26 50 78 62" fill="none" stroke="#2fc0ae" stroke-width="2.4"/>';
    s += '<circle cx="662" cy="202" r="4" fill="#f2b230"/>';
    s += '<text x="668" y="206" font-family="ui-monospace,monospace" font-size="9" fill="#f2b230">MPP</text>';
    s += label(570, 94, "I–V / MPP 追踪", "#2fc0ae", 10.5, "middle");
    s += label(570, 246, "湿热 85/85 · 1000 h", "#6d7885", 10.5, "middle");
    return s;
  }

  /* 清洗 / 来料检验 */
  function clean() {
    var s = scrub("FTO INCOMING CHECK + CLEANING + UV-O₃");
    s += bench();
    s += '<rect x="86" y="112" width="184" height="112" rx="8" fill="#121820" stroke="#2b3340"/>';
    s += '<rect x="90" y="150" width="176" height="70" rx="4" fill="#16232b"/>';
    s += '<path d="M90 152c22 8 44-6 66 2s44 8 66-2 44 2 44 2v-4H90z" fill="#2fc0ae" fill-opacity=".18"/>';
    s += '<rect x="150" y="96" width="58" height="126" rx="3" fill="#8fdcd2" fill-opacity=".22" stroke="#2fc0ae"/>';
    s += '<rect x="150" y="96" width="58" height="8" rx="2" fill="#2fc0ae" fill-opacity=".8"/>';
    [[120, 206], [152, 214], [196, 210], [232, 206], [176, 218]].forEach(function (p, i) {
      s += '<circle class="anim-rise anim-rise-' + (i % 3 + 1) + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (2.4 + (i % 3)) + '" fill="#7fe6d8" fill-opacity=".6"/>';
    });
    s += label(178, 246, "40 kHz · 多槽超声", "#6d7885", 10.5, "middle");
    s += '<rect x="86" y="224" width="184" height="10" rx="3" fill="#242c37"/>';
    s += '<path d="M296 168h40" stroke="#3a4350" stroke-width="1.4" stroke-dasharray="5 5"/>';
    s += '<path d="M330 163l7 5-7 5" fill="none" stroke="#3a4350" stroke-width="1.4"/>';
    s += '<rect x="362" y="96" width="112" height="20" rx="6" fill="#3a2f16" stroke="#f2b230" stroke-opacity=".5"/>';
    s += '<rect class="anim-pulse" x="372" y="112" width="92" height="4" rx="2" fill="#f2b230"/>';
    for (var i = 0; i < 6; i++) {
      s += '<line class="anim-pulse" x1="' + (378 + i * 16) + '" y1="120" x2="' + (374 + i * 18) + '" y2="196" stroke="#f2b230" stroke-opacity=".45" stroke-width="1.4" style="animation-delay:' + (i * .18) + 's"/>';
    }
    s += '<rect x="356" y="196" width="124" height="26" rx="4" fill="#8fdcd2" fill-opacity=".18" stroke="#2fc0ae" stroke-opacity=".7"/>';
    s += label(418, 246, "UV-O₃ · 15–30 min", "#6d7885", 10.5, "middle");
    // 方阻检验
    s += '<rect x="528" y="150" width="118" height="60" rx="6" fill="#1b2029" stroke="#333c48"/>';
    s += '<path d="M544 200v-34M544 176h86M630 176v24" fill="none" stroke="#2fc0ae" stroke-width="1.8"/>';
    s += '<circle cx="630" cy="200" r="3" fill="#f2b230"/>';
    s += '<text x="560" y="170" ' + MONO + ' font-size="9.5" fill="#2fc0ae">R = 7–15 Ω/sq</text>';
    s += label(587, 246, "来料方阻抽检", "#6d7885", 10.5, "middle");
    return s;
  }

  var SCENES = {
    clean:   clean,
    sputter: function () {
      return sputter("#6fbf73", "Ni", {
        title: "MAGNETRON SPUTTERING · NiOx",
        note: "Ar + O₂ 氧分压调控 · 10–30 nm",
        readout: ["P: 功率", "O₂: 分压", "T: 基板温度"]
      });
    },
    slot: function (i) {
      if (i === 2) return slotDie("#a8ddab", { title: "SLOT-DIE · SAM MONOLAYER", molecule: true, note: "0.5–2 mM · 单层覆盖 + 溶剂冲洗" });
      if (i === 4) return slotDie("#e0a53f", { title: "SLOT-DIE · PASSIVATION", note: "1–20 nm 超薄 · 溶剂须不溶下层" });
      return slotDie("#c14a72", { title: "SLOT-DIE · PEROVSKITE", grain: true, wind: "气流辅助干燥", note: "400–800 nm", anneal: "100–150 °C 退火" });
    },
    evap: evap.bind(null, "#8fb8ea"),
    ald: function () { return ald("#7fb6f0"); },
    sputter2: function () {
      return sputter("#c3cbd4", "ITO", {
        title: "MAGNETRON SPUTTERING · ITO",
        note: "Ar + 少量 O₂ · 100–200 nm · 方阻 < 20 Ω/sq",
        readout: ["P: 低功率", "d: 靶基距", "R: < 20 Ω/sq"]
      });
    },
    laser: laser,
    encap: encap
  };

  var ACTIVE = [
    ["fto"],
    ["fto", "niox"],
    ["fto", "niox", "sam"],
    ["fto", "niox", "sam", "pvk"],
    ["fto", "niox", "sam", "pvk", "pass"],
    ["fto", "niox", "sam", "pvk", "pass", "c60"],
    ["fto", "niox", "sam", "pvk", "pass", "c60", "snox"],
    ["fto", "niox", "sam", "pvk", "pass", "c60", "snox", "ito"],
    ["fto", "niox", "sam", "pvk", "pass", "c60", "snox", "ito"],
    ["fto", "niox", "sam", "pvk", "pass", "c60", "snox", "ito", "encap"]
  ];

  function stageSVG(i) {
    var st = STEPS[i];
    return '<svg class="stage-svg" viewBox="0 0 760 560" preserveAspectRatio="xMidYMid meet" role="img" ' +
      'aria-label="' + st.name + '工艺示意与膜层生长过程">' + SCENES[st.key](i) +
      growthZone(i) + hotLayer(i) + "</svg>";
  }

  /* ---------------------------------------------------------
     工艺流程交互
     --------------------------------------------------------- */
  var current = 0;

  function renderStepList() {
    var html = "";
    STEPS.forEach(function (st, i) {
      html += "<li><button class=\"step\" type=\"button\" data-step=\"" + i + "\" title=\"" +
        st.name + " · " + st.en + "\">" +
        '<span class="step-idx">' + icon(st.icon) + "</span>" +
        '<span class="step-txt">' +
          '<span class="step-name">' + st.name + "</span>" +
          '<span class="step-en">' + st.en + "</span>" +
        "</span></button></li>";
    });
    $("#stepList").innerHTML = html;
  }

  function renderPanel(i) {
    var st = STEPS[i];
    var rows = st.specs.map(function (r) {
      return '<div class="spec-row"><span class="spec-key">' + r.k + "</span>" +
        '<span class="spec-val">' + r.v + "</span>" +
        '<span class="spec-num">' + (r.n || "—") + "</span></div>";
    }).join("");
    var keys = st.keys.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    var tags = st.tags.map(function (t, n) {
      return '<span class="tag' + (n === st.tags.length - 1 ? " tag-warn" : "") + '">' + t + "</span>";
    }).join("");

    $("#paramPanel").innerHTML =
      '<div class="panel-block"><span class="eyebrow">工艺参数 · 典型窗口</span><div class="spec">' + rows + "</div></div>" +
      '<div class="panel-block"><span class="eyebrow">关键控制点</span><ul class="keylist">' + keys + "</ul></div>" +
      '<div class="panel-block"><span class="eyebrow">常见缺陷</span><div class="tags">' + tags + "</div></div>" +
      '<div class="callout"><b>工程提示　</b>' + st.tip + "</div>";
  }

  function goStep(i) {
    current = Math.max(0, Math.min(STEPS.length - 1, i));
    var st = STEPS[current];
    $("#stageTag").textContent = st.tag;
    $("#stageTitle").textContent = st.name;
    $("#stageSub").textContent = st.sub;
    $("#stageWhy").textContent = st.why;
    $("#stageCanvas").innerHTML = stageSVG(current);
    stageGlow(current);
    $("#flowPos").textContent = ("0" + (current + 1)).slice(-2);
    $("#flowTotal").textContent = ("0" + STEPS.length).slice(-2);
    renderPanel(current);
    renderQC(current);
    bindHots();
    resetPlayer();
    $$(".step").forEach(function (b) {
      var n = +b.dataset.step;
      b.classList.toggle("is-active", n === current);
      b.classList.toggle("is-done", n < current);
    });
    $("#prevStep").disabled = current === 0;
    $("#nextStep").disabled = current === STEPS.length - 1;
  }

  renderStepList();
  var m = location.search.match(/[?&]s=(\d+)/);
  var startStep = m ? Math.max(0, Math.min(STEPS.length - 1, parseInt(m[1], 10) - 1)) : 0;
  goStep(startStep);
  tickPlayer();

  $("#stepList").addEventListener("click", function (e) {
    var b = e.target.closest(".step");
    if (b) goStep(+b.dataset.step);
  });
  $("#prevStep").addEventListener("click", function () { goStep(current - 1); });
  $("#nextStep").addEventListener("click", function () { goStep(current + 1); });

  var scrubRange = $("#scrub");
  if (scrubRange) {
    scrubRange.addEventListener("pointerdown", function () {
      ply.resumeAfterScrub = ply.on;
      setPaused(true);
    });
    scrubRange.addEventListener("input", function () {
      ply.t = (+scrubRange.value) / 100;
      scrubTo(ply.t);
      paintPlayer();
    });
    scrubRange.addEventListener("change", function () {
      releaseScrub();
      if (ply.resumeAfterScrub && !reduceMotion) setPaused(false);
    });
    scrubRange.addEventListener("pointerup", function () {
      releaseScrub();
      if (ply.resumeAfterScrub && !reduceMotion) setPaused(false);
    });
  }

  var playBtn = $("#playBtn");
  if (playBtn) playBtn.addEventListener("click", function () { setPaused(ply.on); });

  var railToggle = $("#railToggle");
  function setRail(off) {
    var flow = $("#view-flow"), rail = $(".rail");
    if (!flow || !rail) return;
    flow.classList.toggle("rail-off", off);
    rail.classList.toggle("is-collapsed", off);
    if (railToggle) {
      railToggle.setAttribute("aria-expanded", off ? "false" : "true");
      railToggle.setAttribute("title", off ? "展开工序栏" : "收起工序栏");
    }
    try { localStorage.setItem("pp-rail", off ? "off" : "on"); } catch (err) {}
  }
  if (railToggle) {
    railToggle.addEventListener("click", function () {
      setRail(!$(".rail").classList.contains("is-collapsed"));
    });
    var railParam = /[?&]rail=off/.test(location.search);
    var railStored = false;
    try { railStored = localStorage.getItem("pp-rail") === "off"; } catch (err) {}
    if (railParam || railStored) setRail(true);
  }

  /* ---------------------------------------------------------
     层叠结构（本项目实际结构）
     --------------------------------------------------------- */
  var DEVICE = [
    { name: "FTO 玻璃基底", en: "GLASS / FTO", c: "#3f8a95", h: 52,
      method: "外购来料", th: "玻璃 1.1–2.2 mm；FTO 300–600 nm",
      role: "透光并作为底部透明导电电极", way: "采购镀 FTO 导电膜的玻璃基底",
      note: "方阻 7–15 Ω/sq、雾度低于 3%。来料方阻与划伤是组件良率的第一道关口。" },
    { name: "NiOx 空穴传输层", en: "NiOx · HTL", c: "#6fbf73", h: 44,
      method: "PVD 溅射", th: "10–30 nm",
      role: "抽取空穴、阻挡电子，并为 SAM 提供锚定表面", way: "磁控溅射（RF / DC），氧分压调控",
      note: "Ni³⁺/Ni²⁺ 比例与功函数决定与 SAM 的能级匹配，氧分压是主控参数。" },
    { name: "SAM 自组装单分子层", en: "SAM · HTL", c: "#a8ddab", h: 36,
      method: "狭缝涂布", th: "约 1–2 nm 单层",
      role: "修饰 NiOx 表面、调节功函数、改善钙钛矿浸润", way: "狭缝涂布，浓度 0.5–2 mM",
      note: "追求完整单层覆盖而非厚度；涂布后需冲洗去除物理吸附分子。" },
    { name: "PVK 钙钛矿吸光层", en: "PEROVSKITE", c: "#c14a72", h: 70,
      method: "狭缝涂布", th: "400–800 nm",
      role: "吸收光子并产生电子–空穴对", way: "狭缝涂布 + 气流辅助干燥，100–150 °C 退火",
      note: "大面积放大时结晶由干燥动力学主导，风场与基板温度比配方更先要调稳。" },
    { name: "上界面钝化层", en: "PASSIVATION", c: "#e0a53f", h: 36,
      method: "狭缝涂布", th: "1–20 nm",
      role: "钝化表面缺陷、抑制卤素迁移、改善与 C60 的接触", way: "狭缝涂布极稀溶液，80–100 °C 退火",
      note: "溶剂必须不溶解下层钙钛矿；膜厚过厚会变成电子传输势垒。" },
    { name: "C60 电子传输层", en: "C60 · ETL", c: "#5b93d6", h: 40,
      method: "蒸镀", th: "20–40 nm",
      role: "抽取电子、阻挡空穴，无溶剂损伤", way: "真空热蒸发，0.2–1 Å/s",
      note: "本底真空优于 5×10⁻⁶ Torr；C60 易氧掺杂，蒸镀后应尽快进入 ALD。" },
    { name: "SnOx 阻挡层", en: "SnOx BARRIER", c: "#7fb6f0", h: 38,
      method: "ALD", th: "5–20 nm",
      role: "抑制离子与金属扩散，保护下层界面", way: "原子层沉积，TDMASn 与 H₂O / O₃ 交替脉冲",
      note: "工艺温度必须控制在 120 °C 以内，避免损伤 C60 与钙钛矿。" },
    { name: "ITO 背电极", en: "ITO · BACK ELECTRODE", c: "#c3cbd4", h: 40,
      method: "PVD 溅射", th: "100–200 nm",
      role: "透明背电极，避免金属与碘化物反应", way: "磁控溅射，室温基板，方阻 < 20 Ω/sq",
      note: "在「溅射损伤」与「接触电阻」之间取平衡，是大面积均匀性的关键。" }
  ];

  var stackIndex = 2;

  function renderStack() {
    var labels = "", layers = "";
    DEVICE.forEach(function (L, i) {
      labels += '<div class="stack-label' + (i === stackIndex ? " is-active" : "") + '" style="flex:' + L.h + ' 1 0">' +
        "<span>" + L.en + "</span></div>";
      layers += '<div class="layer' + (i === stackIndex ? " is-active" : "") + '" role="listitem" tabindex="0" ' +
        'data-layer="' + i + '" style="flex:' + L.h + ' 1 0;background:' + L.c + '">' +
        '<span class="layer-name">' + L.name + "</span>" +
        '<span class="layer-method">' + L.method + "</span>" +
        '<span class="layer-detail">' + L.th + "</span>" +
      "</div>";
    });
    $("#stackLabels").innerHTML = labels;
    $("#stackLayers").innerHTML = layers;
    renderStackPanel();
  }

  function renderStackPanel() {
    var L = DEVICE[stackIndex];
    $("#stackPanel").innerHTML =
      '<div class="panel-block"><span class="eyebrow">本项目器件结构</span>' +
        '<h3 style="font-size:19px;line-height:1.3">反式结构 p–i–n</h3>' +
        '<p style="margin-top:8px;font-size:12.5px;color:var(--text-2);line-height:1.7">' +
        "从基底到顶电极：FTO → NiOx → SAM → PVK → 钝化 → C60 → SnOx → ITO。光从 FTO 玻璃侧入射，" +
        "空穴经 NiOx 与 SAM 抽取，电子经 C60 与 SnOx 收集到 ITO 背电极。</p></div>" +
      '<div class="panel-block"><span class="eyebrow">' + L.en + "</span>" +
        '<h3 style="font-size:16px;margin-bottom:10px">' + L.name + "</h3>" +
        '<div class="spec">' +
          specRow("制备工艺", L.method) +
          specRow("厚度", L.th) +
          specRow("功能", L.role) +
          specRow("实现方式", L.way) +
        "</div></div>" +
      '<div class="callout">' + L.note + "</div>";
  }

  function specRow(k, v) {
    return '<div class="spec-row" style="grid-template-columns:72px minmax(0,1fr)">' +
      '<span class="spec-key">' + k + "</span>" +
      '<span class="spec-val">' + v + "</span></div>";
  }

  $("#stackLayers").addEventListener("click", function (e) {
    var el = e.target.closest(".layer");
    if (el) { stackIndex = +el.dataset.layer; renderStack(); }
  });
  $("#stackLayers").addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var el = e.target.closest(".layer");
    if (el) { e.preventDefault(); stackIndex = +el.dataset.layer; renderStack(); }
  });
  renderStack();

  /* ---------------------------------------------------------
     互连划线
     --------------------------------------------------------- */
  var PINS = {
    p1: {
      tag: "P1", title: "P1 — 隔离 FTO 前电极",
      when: "在 NiOx 溅射之前",
      depth: "只刻穿 FTO / 透明前电极",
      way: "532 nm 或 1064 nm 纳秒激光，在 FTO 上划出平行沟槽",
      why: "P1 把相邻子电池的 FTO 前电极断开。沟槽随后被 NiOx、SAM 与钙钛矿逐层覆盖填充，因此 P1 越窄越好，否则直接加宽死区。它安排在清洗之后、NiOx 沉积之前完成。",
      watch: ["沟槽两侧不得有 FTO 残留搭接，否则子电池短路。", "刻蚀边缘的熔渣与微裂纹会引起局部漏电。", "P1 与 P2 的间距是死区宽度的下限。"]
    },
    p2: {
      tag: "P2", title: "P2 — 打通互连通道",
      when: "在 ITO 背电极沉积之前",
      depth: "刻穿 NiOx / SAM / PVK / 钝化 / C60 / SnOx，停在 FTO 表面",
      way: "需要同时清穿六层功能膜，功率密度高于 P1",
      why: "P2 暴露出前一个子电池的 FTO，让后一个子电池的 ITO 背电极与之导通，从而把所有子电池串联起来。叠层中 C60 与 SnOx 的刻蚀阈值差异大，刻蚀不净会引入高接触电阻，I-V 曲线出现 S 形畸变。",
      watch: ["必须清穿至 FTO，可用方阻测量或截面 SEM 验证。", "过度刻蚀损伤 FTO 会抬高互连电阻。", "需针对 C60 / SnOx 叠层单独优化激光参数。"]
    },
    p3: {
      tag: "P3", title: "P3 — 隔离 ITO 背电极",
      when: "在流程末端、封装之前",
      depth: "刻穿 ITO 背电极",
      way: "与 P2 类似但深度更浅，目标是彻底切断透明背电极",
      why: "P3 切断相邻子电池的 ITO，防止形成旁路。若切不净，组件开路电压会低于「子电池数 × 单片电压」，表现为明显的失配损失。",
      watch: ["ITO 必须完全断开，不能有导电搭接。", "避免切穿至下层造成新的漏电通道。", "用 EL 成像可以快速定位残留搭接点。"]
    }
  };

  var pinKey = "p1";

  function annot(x, y, t, c) {
    return '<rect x="' + (x - 15) + '" y="' + (y - 14) + '" width="30" height="17" rx="4" fill="' + c + '"/>' +
      '<text x="' + x + '" y="' + (y - 1.5) + '" text-anchor="middle" font-family="ui-monospace,monospace" ' +
      'font-size="10.5" font-weight="700" fill="#1b1408">' + t + "</text>";
  }

  var IC_BANDS = [
    { id: "fto", n: "FTO", c: "#3f8a95", h: 22 },
    { id: "niox", n: "NiOx", c: "#6fbf73", h: 14 },
    { id: "sam", n: "SAM", c: "#a8ddab", h: 11 },
    { id: "pvk", n: "PVK", c: "#c14a72", h: 20 },
    { id: "pass", n: "钝化", c: "#e0a53f", h: 11 },
    { id: "c60", n: "C60", c: "#5b93d6", h: 14 },
    { id: "snox", n: "SnOx", c: "#7fb6f0", h: 11 },
    { id: "ito", n: "ITO", c: "#c3cbd4", h: 18 }
  ];
  var IC_BAND_BY_ID = {};
  IC_BANDS.forEach(function (b) { IC_BAND_BY_ID[b.id] = b; });
  var IC_FUNC = ["niox", "sam", "pvk", "pass", "c60", "snox"];

  function icSVG(key) {
    var x0 = 60, x1 = 700, w = x1 - x0, top = 92;
    var bands = IC_BANDS;
    var yOf = {}, acc = top;
    bands.forEach(function (b) { yOf[b.id] = acc; acc += b.h; });
    var px = [x0 + w * 0.42, x0 + w * 0.50, x0 + w * 0.58];
    var mid = (px[0] + px[2]) / 2;

    var s = '<svg viewBox="0 0 760 340" preserveAspectRatio="xMidYMid meet" role="img" aria-label="P1 P2 P3 激光划线示意">';
    s += '<rect x="' + x0 + '" y="' + (top - 12) + '" width="' + (mid - x0) + '" height="' + (acc - top + 24) + '" fill="#2fc0ae" fill-opacity=".045"/>';
    s += '<rect x="' + mid + '" y="' + (top - 12) + '" width="' + (x1 - mid) + '" height="' + (acc - top + 24) + '" fill="#f2b230" fill-opacity=".045"/>';
    s += label((x0 + px[0]) / 2, top - 26, "子电池 n", "#6d7885", 10, "middle");
    s += label((px[2] + x1) / 2, top - 26, "子电池 n+1", "#6d7885", 10, "middle");

    bands.forEach(function (b) {
      s += '<rect x="' + x0 + '" y="' + yOf[b.id] + '" width="' + w + '" height="' + b.h + '" fill="' + b.c + '" fill-opacity=".72"/>';
      s += '<rect x="' + x0 + '" y="' + yOf[b.id] + '" width="' + w + '" height="' + (b.h / 2.8) + '" fill="#ffffff" fill-opacity=".12"/>';
      s += '<text x="' + (x0 + 9) + '" y="' + (yOf[b.id] + b.h - 4) + '" font-size="9" fill="#0e1116" font-weight="600" ' +
           'font-family="-apple-system,Segoe UI,Microsoft YaHei,sans-serif">' + b.n + "</text>";
    });

    ["p1", "p2", "p3"].forEach(function (k, i) {
      s += '<line x1="' + px[i] + '" y1="' + (top - 12) + '" x2="' + px[i] + '" y2="' + (acc + 10) + '" ' +
           'stroke="#f2b230" stroke-width="1" stroke-dasharray="3 4" opacity="' + (key === k ? .85 : .22) + '"/>';
    });

    // P1 只断 FTO
    var on1 = key === "p1";
    s += '<rect x="' + (px[0] - 3) + '" y="' + yOf.fto + '" width="6" height="' + bands[0].h + '" fill="#0b0d10" opacity="' + (on1 ? 1 : .32) + '"/>';
    if (on1) s += annot(px[0], yOf.fto - 12, "P1", "#f2b230");

    // P2 刻穿中间六层至 FTO，ITO 填入通道
    var on2 = key === "p2";
    var y2 = yOf.niox, h2 = yOf.ito - y2;
    s += '<rect x="' + (px[1] - 3) + '" y="' + y2 + '" width="6" height="' + h2 + '" fill="#0b0d10" opacity="' + (on2 ? .95 : .32) + '"/>';
    s += '<rect x="' + (px[1] - 3) + '" y="' + yOf.ito + '" width="6" height="' + bands[7].h + '" fill="#c3cbd4" opacity="' + (on2 ? .95 : .3) + '"/>';
    if (on2) s += annot(px[1], yOf.niox - 12, "P2", "#f2b230");

    // P3 只断 ITO
    var on3 = key === "p3";
    s += '<rect x="' + (px[2] - 3) + '" y="' + yOf.ito + '" width="6" height="' + bands[7].h + '" fill="#0b0d10" opacity="' + (on3 ? .95 : .32) + '"/>';
    if (on3) s += annot(px[2], yOf.ito - 12, "P3", "#f2b230");

    s += '<rect x="' + x0 + '" y="' + top + '" width="' + w + '" height="' + (acc - top) + '" fill="none" stroke="#3a4350"/>';

    // 串联电流
    var cy = yOf.ito + bands[7].h - 5;
    s += '<path class="anim-dash" d="M' + (px[1] - 88) + " " + cy + " H" + px[1] + " V" + (yOf.fto + bands[0].h - 5) + " H" + (x1 - 46) + '" ' +
         'fill="none" stroke="#f2b230" stroke-width="2" stroke-linejoin="round"/>';
    s += '<path d="M' + (x1 - 53) + " " + (yOf.fto + bands[0].h - 9) + 'l8 4-8 4z" fill="#f2b230"/>';
    s += '<line x1="' + (x1 - 136) + '" y1="' + (top - 54) + '" x2="' + (x1 - 110) + '" y2="' + (top - 54) + '" stroke="#f2b230" stroke-width="2" stroke-dasharray="4 4"/>';
    s += '<path d="M' + (x1 - 115) + " " + (top - 58) + 'l6 4-6 4z" fill="#f2b230"/>';
    s += label(x1 - 104, top - 51, "串联电流", "#f2b230", 10.5, "start");

    var dTop = acc + 20;
    s += '<path d="M' + px[0] + " " + dTop + "h" + (px[2] - px[0]) + '" stroke="#e2704f" stroke-width="1.2"/>';
    s += '<path d="M' + px[0] + " " + (dTop - 5) + "v10M" + px[2] + " " + (dTop - 5) + 'v10" stroke="#e2704f" stroke-width="1.2"/>';
    s += label(mid, dTop + 20, "死区 · 不发电", "#e2704f", 10, "middle");
    s += '<path d="M' + (x0 + 14) + " " + dTop + "H" + px[0] + '" stroke="#333c48" stroke-dasharray="4 4"/>';
    s += '<path d="M' + px[2] + " " + dTop + "H" + (x1 - 14) + '" stroke="#333c48" stroke-dasharray="4 4"/>';
    s += label((x0 + px[0]) / 2, dTop + 20, "发电区", "#6d7885", 10, "middle");
    s += label((px[2] + x1) / 2, dTop + 20, "发电区", "#6d7885", 10, "middle");
    return s + "</svg>";
  }

  function renderPin() {
    var p = PINS[pinKey];
    $("#icCanvas").innerHTML = icSVG(pinKey);
    var watch = p.watch.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    $("#pinPanel").innerHTML =
      '<div class="panel-block"><span class="eyebrow">' + p.tag + " 划线</span>" +
        '<h3 style="font-size:19px;line-height:1.3">' + p.title + "</h3>" +
        '<p style="margin-top:8px;font-size:12.5px;color:var(--text-2);line-height:1.7">' + p.why + "</p></div>" +
      '<div class="panel-block"><span class="eyebrow">工艺窗口</span><div class="spec">' +
        specRow("时机", p.when) + specRow("刻蚀深度", p.depth) + specRow("实现方式", p.way) + "</div></div>" +
      '<div class="panel-block"><span class="eyebrow">控制要点</span><ul class="keylist">' + watch + "</ul></div>";
  }

  $$(".seg[data-pin]").forEach(function (b) {
    b.addEventListener("click", function () {
      pinKey = b.dataset.pin;
      $$(".seg[data-pin]").forEach(function (x) { x.classList.toggle("is-active", x === b); });
      renderPin();
    });
  });
  renderPin();

  /* -------- 互连全流程时间线动画 -------- */
  var IC_CYCLE = 16.0;

  /* 真实工艺顺序：FTO 上线 → P1 → 逐层沉积 → P2 → ITO → P3 → 串联电流 */
  var IC_TL = [
    { t0: 0.0,  t1: 1.2,  kind: "base",                        label: "FTO 基底上线",         short: "FTO 上线" },
    { t0: 1.2,  t1: 2.2,  kind: "scribe", cut: "p1", col: "p1", label: "P1 隔离 FTO 前电极",   short: "P1" },
    { t0: 2.2,  t1: 3.2,  kind: "grow",   band: "niox",         label: "NiOx 空穴传输层 PVD",  short: "NiOx" },
    { t0: 3.2,  t1: 4.2,  kind: "grow",   band: "sam",          label: "SAM 空穴传输层涂布",   short: "SAM" },
    { t0: 4.2,  t1: 5.6,  kind: "grow",   band: "pvk",          label: "PVK 钙钛矿吸光层涂布", short: "PVK" },
    { t0: 5.6,  t1: 6.6,  kind: "grow",   band: "pass",         label: "上界面钝化层涂布",     short: "钝化" },
    { t0: 6.6,  t1: 7.7,  kind: "grow",   band: "c60",          label: "C60 电子传输层蒸镀",   short: "C60" },
    { t0: 7.7,  t1: 8.8,  kind: "grow",   band: "snox",         label: "SnOx 阻挡层 ALD",      short: "SnOx" },
    { t0: 8.8,  t1: 10.0, kind: "scribe", cut: "p2", col: "p2", label: "P2 清穿功能层至 FTO",  short: "P2" },
    { t0: 10.0, t1: 11.4, kind: "grow",   band: "ito",          label: "ITO 背电极 PVD",       short: "ITO" },
    { t0: 11.4, t1: 12.6, kind: "scribe", cut: "p3", col: "p3", label: "P3 隔离 ITO 背电极",   short: "P3" },
    { t0: 12.6, t1: 16.0, kind: "current",                      label: "相邻子电池串联电流回路", short: "串联电流" }
  ];

  var IC_G = (function () {
    var x0 = 84, x1 = 690, glassTop = 250, glassH = 16;
    var order = ["fto", "niox", "sam", "pvk", "pass", "c60", "snox", "ito"];
    var yb = {}, yt = {}, y = glassTop;
    order.forEach(function (id) {
      var h = IC_BAND_BY_ID[id].h;
      yb[id] = y; yt[id] = y - h; y = y - h;
    });
    var w = x1 - x0;
    return {
      x0: x0, x1: x1, w: w, order: order,
      glassTop: glassTop, glassH: glassH, top: y,
      yb: yb, yt: yt,
      px: { p1: x0 + w * 0.452, p2: x0 + w * 0.524, p3: x0 + w * 0.596 },
      half: 5
    };
  })();

  function icClamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function icPhaseIdx(t) {
    var idx = 0;
    for (var i = 0; i < IC_TL.length; i++) if (t >= IC_TL[i].t0) idx = i;
    return idx;
  }

  function icPhaseP(t, ph) { return icClamp01((t - ph.t0) / (ph.t1 - ph.t0)); }

  function icBandP(t, id) {
    if (id === "fto") return icPhaseP(t, IC_TL[0]);
    for (var i = 0; i < IC_TL.length; i++) {
      var p = IC_TL[i];
      if (p.kind === "grow" && p.band === id) return icPhaseP(t, p);
    }
    return 0;
  }

  function icCutP(t, cut) {
    for (var i = 0; i < IC_TL.length; i++) {
      var p = IC_TL[i];
      if (p.kind === "scribe" && p.cut === cut) return icPhaseP(t, p);
    }
    return 0;
  }

  function icFont(size, weight, fill, opacity) {
    return 'font-family="-apple-system,Segoe UI,Microsoft YaHei,sans-serif" font-size="' + size + '"' +
      ' font-weight="' + (weight || 400) + '" fill="' + fill + '"' +
      (opacity === undefined ? "" : ' opacity="' + opacity + '"');
  }

  function icFlowSVG(t) {
    var G = IC_G, x0 = G.x0, x1 = G.x1, w = G.w, px = G.px, half = G.half;
    var pi = icPhaseIdx(t), ph = IC_TL[pi], pp = icPhaseP(t, ph);
    var S = '<svg viewBox="0 0 760 302" preserveAspectRatio="xMidYMid meet" role="img" ' +
      'aria-label="互连划线全流程膜层生长与串联电流动画">';

    /* 顶部阶段指示与阶段进度 */
    var no = (pi + 1 < 10 ? "0" : "") + (pi + 1);
    S += label(x0, 20, "PROCESS TIMELINE · " + no + " / " + IC_TL.length, "#6d7885", 9.5, "start");
    S += '<text x="' + x0 + '" y="42" ' + icFont(15, 600, "#e9edf2") + '>' + ph.label + '</text>';
    S += '<rect x="' + x0 + '" y="52" width="' + w + '" height="3" rx="1.5" fill="#232932"/>';
    S += '<rect x="' + x0 + '" y="52" width="' + (w * pp).toFixed(1) + '" height="3" rx="1.5" fill="#f2b230"/>';

    /* 划线位置的参考虚线（压在膜层下方） */
    ["p1", "p2", "p3"].forEach(function (k) {
      var on = (ph.kind === "scribe" && ph.cut === k);
      S += '<line x1="' + px[k] + '" y1="' + (G.top - 6) + '" x2="' + px[k] + '" y2="' + (G.glassTop + G.glassH) + '" ' +
        'stroke="#f2b230" stroke-width="1" stroke-dasharray="3 4" opacity="' + (on ? .5 : .14) + '"/>';
    });

    /* 玻璃基底 + FTO：随上线进度自下滑入 */
    var pBase = icBandP(t, "fto"), dy = (1 - pBase) * 28;
    S += '<g transform="translate(0 ' + dy.toFixed(1) + ')" opacity="' + (0.12 + 0.88 * pBase).toFixed(2) + '">';
    S += '<rect x="' + x0 + '" y="' + G.glassTop + '" width="' + w + '" height="' + G.glassH + '" fill="#161d26" stroke="#2b3948"/>';
    S += '<text x="' + (x0 + 8) + '" y="' + (G.glassTop + 11) + '" ' + icFont(9, 400, "#6d7885") + '>玻璃基底 · FTO 外购</text>';
    S += icBandRect("fto", pBase);
    S += '</g>';

    /* P1：只切断 FTO */
    var c1 = icCutP(t, "p1");
    if (c1 > 0) {
      S += '<rect x="' + (px.p1 - half) + '" y="' + G.yt.fto + '" width="' + (half * 2) + '" height="' +
        (IC_BAND_BY_ID.fto.h * c1).toFixed(1) + '" fill="#0b0d10" opacity=".96"/>';
    }

    /* 中间功能层逐层生长 */
    ["niox", "sam", "pvk", "pass", "c60", "snox"].forEach(function (id) {
      S += icBandRect(id, icBandP(t, id));
    });

    /* P2：清穿功能层，停在 FTO 表面 */
    var c2 = icCutP(t, "p2");
    if (c2 > 0) {
      var y2 = G.yt.snox, h2 = (G.yt.fto - G.yt.snox) * c2;
      S += '<rect x="' + (px.p2 - half) + '" y="' + y2 + '" width="' + (half * 2) + '" height="' + h2.toFixed(1) + '" fill="#0b0d10" opacity=".96"/>';
    }

    /* ITO 背电极 + 填入 P2 的互连柱 */
    var pIto = icBandP(t, "ito");
    if (pIto > 0) {
      S += icBandRect("ito", pIto);
      if (c2 >= 0.999) {
        var plugH = (G.yt.fto - G.yb.ito) * pIto;
        S += '<rect x="' + (px.p2 - half) + '" y="' + (G.yt.fto - plugH).toFixed(1) + '" width="' + (half * 2) +
          '" height="' + plugH.toFixed(1) + '" fill="' + IC_BAND_BY_ID.ito.c + '" fill-opacity=".88"/>';
      }
    }

    /* P3：只切断 ITO */
    var c3 = icCutP(t, "p3");
    if (c3 > 0) {
      S += '<rect x="' + (px.p3 - half) + '" y="' + G.yt.ito + '" width="' + (half * 2) + '" height="' +
        (IC_BAND_BY_ID.ito.h * c3).toFixed(1) + '" fill="#0b0d10" opacity=".96"/>';
    }

    /* 激光头与刻蚀光斑 */
    if (ph.kind === "scribe" && pp < 1) {
      var sx = px[ph.col], cutTop, cutBot;
      if (ph.cut === "p1") { cutTop = G.yt.fto; cutBot = G.yb.fto; }
      else if (ph.cut === "p2") { cutTop = G.yt.snox; cutBot = G.yt.fto; }
      else { cutTop = G.yt.ito; cutBot = G.yb.ito; }
      var cutY = cutTop + (cutBot - cutTop) * pp;
      S += '<line x1="' + sx + '" y1="76" x2="' + sx + '" y2="' + cutY.toFixed(1) + '" stroke="#f2b230" ' +
        'stroke-width="1.6" stroke-dasharray="5 4" opacity=".7"/>';
      S += '<rect x="' + (sx - 15) + '" y="70" width="30" height="15" rx="3" fill="#f2b230" fill-opacity=".16" stroke="#f2b230"/>';
      S += label(sx, 80.5, ph.cut.toUpperCase(), "#f2b230", 9.5, "middle");
      S += '<circle cx="' + sx + '" cy="' + cutY.toFixed(1) + '" r="5" fill="#f2b230" opacity=".28"/>';
      S += '<circle cx="' + sx + '" cy="' + cutY.toFixed(1) + '" r="1.9" fill="#fff7e2"/>';
    }

    /* 沉积源与生长前沿 */
    if (ph.kind === "grow") {
      var gb = ph.band, gp = icBandP(t, gb), gy = G.yb[gb] - IC_BAND_BY_ID[gb].h * gp;
      S += '<line x1="' + x0 + '" y1="' + gy.toFixed(1) + '" x2="' + x1 + '" y2="' + gy.toFixed(1) + '" ' +
        'stroke="#ffffff" stroke-opacity=".42" stroke-width="1" stroke-dasharray="7 6"/>';
      if (gb === "sam" || gb === "pvk" || gb === "pass") {
        var sweep = (t * 0.5) % 1, hx = x0 + w * (0.1 + 0.74 * sweep);
        S += '<rect x="' + hx.toFixed(1) + '" y="' + (gy - 17) + '" width="48" height="10" rx="3" fill="#1f242d" stroke="#f2b230" stroke-opacity=".75"/>';
        S += label(hx + 24, gy - 9.5, "SLOT-DIE", "#f2b230", 7.5, "middle");
        S += '<path d="M' + hx.toFixed(1) + ' ' + (gy - 7) + 'h48" stroke="#f2b230" stroke-width="2" opacity=".4"/>';
      } else {
        var tag = gb === "niox" || gb === "ito" ? "PVD 溅射" : gb === "c60" ? "C60 蒸镀" : "ALD 循环";
        S += '<rect x="' + (x0 + w * 0.5 - 33) + '" y="' + (gy - 58) + '" width="66" height="12" rx="3" fill="#1f242d" stroke="#f2b230" stroke-opacity=".6"/>';
        S += label(x0 + w * 0.5, gy - 49.5, tag, "#f2b230", 7.5, "middle");
        for (var k = 0; k < 6; k++) {
          var fx = x0 + w * (0.1 + 0.8 * ((t * 0.34 + k * 0.17) % 1));
          var fq = (t * 1.5 + k * 0.31) % 1;
          var fy = gy - 44 * (1 - fq) - 5;
          S += '<circle cx="' + fx.toFixed(1) + '" cy="' + fy.toFixed(1) + '" r="1.5" fill="#f2b230" ' +
            'opacity="' + (0.22 + 0.5 * (1 - fq)).toFixed(2) + '"/>';
        }
      }
    }

    /* 串联电流回路 */
    if (t >= IC_TL[11].t0) {
      var yIto = (G.yt.ito + G.yb.ito) / 2 + 1;
      var yFto = (G.yt.fto + G.yb.fto) / 2 + 1;
      var xs = x0 + w * 0.13, xe = x1 - 30;
      var pts = [[xs, yIto], [px.p2, yIto], [px.p2, yFto], [xe, yFto]];
      var segs = [], lens = [], total = 0;
      for (var q = 0; q < pts.length - 1; q++) {
        var sg = [pts[q], pts[q + 1]];
        var L = Math.abs(sg[1][0] - sg[0][0]) + Math.abs(sg[1][1] - sg[0][1]);
        segs.push(sg); lens.push(L); total += L;
      }
      var d = "M" + xs + " " + yIto + "L" + px.p2 + " " + yIto + "L" + px.p2 + " " + yFto + "L" + xe + " " + yFto;
      S += '<path d="' + d + '" fill="none" stroke="#f2b230" stroke-width="2.2" stroke-linejoin="round" ' +
        'stroke-dasharray="9 5" stroke-dashoffset="' + (-(t * 26) % 14).toFixed(1) + '" opacity=".92"/>';
      S += '<path d="M' + (xe - 7) + ' ' + (yFto - 4.5) + 'l8 4.5-8 4.5z" fill="#f2b230"/>';
      var pointAt = function (f) {
        var target = f * total, acc = 0;
        for (var j = 0; j < segs.length; j++) {
          if (acc + lens[j] >= target || j === segs.length - 1) {
            var lf = lens[j] ? (target - acc) / lens[j] : 0;
            lf = icClamp01(lf);
            return [segs[j][0][0] + (segs[j][1][0] - segs[j][0][0]) * lf,
                    segs[j][0][1] + (segs[j][1][1] - segs[j][0][1]) * lf];
          }
          acc += lens[j];
        }
        return pts[pts.length - 1];
      };
      for (var m = 0; m < 3; m++) {
        var f = ((t * 0.42) + m / 3) % 1, pt = pointAt(f);
        S += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="' + (m === 0 ? 2.6 : 2) + '" fill="#fff7e2"/>';
      }
      /* 子电池内部由 FTO 到 ITO 的电流 */
      var ux = x0 + w * 0.79;
      S += '<path d="M' + ux + ' ' + (yFto - 3) + 'V' + (yIto + 9) + '" fill="none" stroke="#2fc0ae" stroke-width="1.7" ' +
        'stroke-dasharray="5 4" stroke-dashoffset="' + (-(t * 22) % 9).toFixed(1) + '" opacity=".92"/>';
      S += '<path d="M' + (ux - 4) + ' ' + (yIto + 10) + 'l4-8 4 8z" fill="#2fc0ae"/>';
      S += label(xs, yIto - 12, "ITO(n)", "#f2b230", 9, "start");
      S += label(x1 + 6, yFto + 3, "FTO(n+1)", "#f2b230", 9, "start");
      S += label(ux + 8, (yIto + yFto) / 2, "子电池内部", "#2fc0ae", 8.5, "start");
      S += label((xs + px.p2) / 2, yIto - 12, "串联电流经 P2 通道", "#f2b230", 9.5, "middle");
    }

    /* 子电池与死区标注 */
    var dTop = G.glassTop + G.glassH + 8;
    S += '<path d="M' + px.p1 + ' ' + dTop + 'H' + px.p3 + '" stroke="#e2704f" stroke-width="1.1"/>';
    S += '<path d="M' + px.p1 + ' ' + (dTop - 4) + 'v8M' + px.p3 + ' ' + (dTop - 4) + 'v8" stroke="#e2704f" stroke-width="1.1"/>';
    S += '<path d="M' + x0 + ' ' + dTop + 'H' + px.p1 + '" stroke="#333c48" stroke-dasharray="4 4"/>';
    S += '<path d="M' + px.p3 + ' ' + dTop + 'H' + x1 + '" stroke="#333c48" stroke-dasharray="4 4"/>';
    S += label((px.p1 + px.p3) / 2, dTop + 18, "死区 · 不发电", "#e2704f", 9.5, "middle");
    S += label((x0 + px.p1) / 2, dTop + 18, "发电区 · 子电池 n", "#6d7885", 9.5, "middle");
    S += label((px.p3 + x1) / 2, dTop + 18, "发电区 · 子电池 n+1", "#6d7885", 9.5, "middle");

    return S + "</svg>";
  }

  function icBandRect(id, p) {
    if (p <= 0.001) return "";
    var b = IC_BAND_BY_ID[id], h = b.h * p, yb = IC_G.yb[id], yT = yb - h;
    var s = '<g class="icf-band" data-band="' + id + '"><title>' + b.n + '</title>';
    s += '<rect x="' + IC_G.x0 + '" y="' + yT.toFixed(1) + '" width="' + IC_G.w + '" height="' + h.toFixed(1) +
      '" fill="' + b.c + '" fill-opacity=".72"/>';
    s += '<rect x="' + IC_G.x0 + '" y="' + yT.toFixed(1) + '" width="' + IC_G.w + '" height="' +
      Math.max(0, h * 0.32).toFixed(1) + '" fill="#ffffff" fill-opacity=".1"/>';
    if (h > 7) {
      s += '<text x="' + (IC_G.x0 + 8) + '" y="' + (yb - 4) + '" ' + icFont(9, 600, "#0e1116", (0.2 + 0.8 * p).toFixed(2)) +
        '>' + b.n + '</text>';
    }
    return s + "</g>";
  }

  var icPly = { on: true, t: 0, mark: 0, scrubbing: false, resume: false, last: -1 };

  function icBuildSteps() {
    var el = $("#icSteps");
    if (!el) return;
    el.innerHTML = IC_TL.map(function (p, i) {
      return '<span role="listitem"><button class="ic-step" type="button" data-i="' + i + '">' +
        '<b>' + (i + 1 < 10 ? "0" : "") + (i + 1) + '</b>' + p.short + '</button></span>';
    }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".ic-step") : null;
      if (!b) return;
      icPly.t = IC_TL[+b.dataset.i].t0 + 0.001;
      icPly.mark = performance.now();
      renderICFlow(true);
    });
  }

  function icSetPaused(p) {
    icPly.on = !p;
    var pl = $("#icPlayer");
    if (pl) pl.classList.toggle("is-paused", p);
    var btn = $("#icPlayBtn");
    if (btn) btn.setAttribute("aria-label", p ? "播放动画" : "暂停动画");
    icPly.mark = performance.now();
  }

  function renderICFlow(force) {
    var cv = $("#icFlowCanvas");
    if (!cv) return;
    var t = icPly.t, pi = icPhaseIdx(t);
    cv.innerHTML = icFlowSVG(t);
    var tm = $("#icTime");
    if (tm) tm.textContent = t.toFixed(1) + "s / " + IC_CYCLE.toFixed(1) + "s";
    var pe = $("#icPhase");
    if (pe) pe.textContent = IC_TL[pi].label;
    var sc = $("#icScrub");
    if (sc && !icPly.scrubbing) sc.value = Math.round(t / IC_CYCLE * 1000);
    if (force || pi !== icPly.last) {
      icPly.last = pi;
      $$("#icSteps .ic-step").forEach(function (b, i) {
        b.classList.toggle("is-active", i === pi);
        b.classList.toggle("is-done", i < pi);
      });
    }
  }

  function icTick() {
    var v = $("#view-interconnect");
    var active = v && v.classList.contains("is-active");
    var now = performance.now();
    if (active && icPly.on && !icPly.scrubbing) {
      icPly.t += (now - icPly.mark) / 1000;
      if (icPly.t >= IC_CYCLE) icPly.t -= IC_CYCLE;
      icPly.mark = now;
      renderICFlow();
    } else {
      icPly.mark = now;
    }
    requestAnimationFrame(icTick);
  }

  if ($("#icSteps")) {
    icBuildSteps();
    renderICFlow(true);

    var icScrub = $("#icScrub");
    if (icScrub) {
      icScrub.addEventListener("pointerdown", function () { icPly.resume = icPly.on; icPly.scrubbing = true; });
      icScrub.addEventListener("input", function () {
        icPly.scrubbing = true;
        icPly.t = (+icScrub.value) / 1000 * IC_CYCLE;
        icPly.mark = performance.now();
        renderICFlow();
      });
      var icDoneScrub = function () {
        icPly.scrubbing = false;
        icPly.mark = performance.now();
        if (icPly.resume && !reduceMotion) icSetPaused(false);
      };
      icScrub.addEventListener("change", icDoneScrub);
      icScrub.addEventListener("pointerup", icDoneScrub);
    }

    var icPlayBtn = $("#icPlayBtn");
    if (icPlayBtn) icPlayBtn.addEventListener("click", function () { icSetPaused(icPly.on); });

    if (reduceMotion) icSetPaused(true);
    requestAnimationFrame(icTick);
  }

  /* -------- GFF 计算器 -------- */
  var deadRange = $("#deadRange"), cellRange = $("#cellRange");

  function updateGFF() {
    var dead = +deadRange.value, cell = +cellRange.value;
    var gff = cell / (cell + dead) * 100;
    var cm = cell / 1000, dm = dead / 1000;
    $("#deadVal").textContent = dead + " µm";
    $("#cellVal").textContent = cm.toFixed(2) + " mm";
    $("#gffOut").textContent = gff.toFixed(2) + "%";
    $("#gffBar").style.width = gff.toFixed(2) + "%";
    var fsub = $("#gffFormulaSub");
    if (fsub) {
      fsub.textContent = cm.toFixed(2) + " mm / (" + cm.toFixed(2) + " mm + " + dm.toFixed(2) + " mm) = " + gff.toFixed(2) + "%";
    }
    $("#gffNote").textContent = "组件节距 W_pitch = " + (cm + dm).toFixed(2) + " mm，死区占比 " +
      (100 - gff).toFixed(2) + "%。死区越窄、子电池越宽，GFF 越高，串联损耗越低。";
    $("#gffBar").style.background = gff > 96 ? "#2fc0ae" : gff > 93 ? "#f2b230" : "#e2704f";
  }
  deadRange.addEventListener("input", updateGFF);
  cellRange.addEventListener("input", updateGFF);
  updateGFF();

  /* ---------------------------------------------------------
     质量与失效
     --------------------------------------------------------- */
  var QUALITY = [
    {
      title: "基底与 NiOx 溅射", c: "#6fbf73",
      items: [
        { n: "FTO 方阻超标与划伤",
          sign: "串联电阻偏高，或出现不可修复的短路、断路。",
          cause: "来料方阻分布不均，搬运与清洗过程中 FTO 面产生划伤。",
          fix: "来料抽检方阻与雾度，建立缺陷图谱；划伤片直接报废，清洗段改用软接触传输。" },
        { n: "NiOx 覆盖不全",
          sign: "暗电流偏大，V_oc 与 FF 同时下降。",
          cause: "溅射功率不足或基板移动过快，边缘区域膜层偏薄。",
          fix: "优化靶基距与基板偏压，检查边缘均匀性，必要时二次补镀。" },
        { n: "Ni³⁺/Ni²⁺ 比例失衡",
          sign: "界面复合加剧，FF 下降，稳定性变差。",
          cause: "氧分压偏离最优窗口，化学计量比失控。",
          fix: "用 XPS 标定氧分压与 Ni³⁺ 比例的关系，锁定工艺窗口并做在线监控。" },
        { n: "NiOx 表面污染",
          sign: "SAM 锚定不良、钙钛矿浸润性差，膜面出现缩孔。",
          cause: "溅射后长时间暴露空气，表面吸附碳氢污染物。",
          fix: "溅射后真空传递或短时 UV-O₃ 处理，控制在 30 min 内进入 SAM 工序。" }
      ]
    },
    {
      title: "SAM 与钙钛矿狭缝涂布", c: "#d2507a",
      items: [
        { n: "SAM 团聚与多层堆积",
          sign: "串联电阻升高，空穴提取变差，V_oc 下降。",
          cause: "溶液浓度过高、干燥过快，分子来不及形成单层。",
          fix: "浓度降至 0.5–2 mM，涂布后用纯溶剂冲洗，优化基板温度与干燥速率。" },
        { n: "SAM 覆盖不均",
          sign: "EL 图像亮度不均，局部复合明显。",
          cause: "涂布速度与干燥不匹配，形成 SAM 咖啡环。",
          fix: "匹配涂布速度、基板温度与风场，必要时改为多次薄涂。" },
        { n: "钙钛矿针孔",
          sign: "并联电阻低，组件效率离散，局部发热。",
          cause: "湿膜干燥过快、前驱体未过滤、SAM 表面浸润不良。",
          fix: "前驱体 0.45 µm 过滤，优化气流与基板温度，改善 SAM 表面能。" },
        { n: "咖啡环与厚度不均（大面积）",
          sign: "膜面颜色不均，组件效率分布离散。",
          cause: "干燥过程中的毛细流与对流，涂布速度与风场不匹配。",
          fix: "匹配涂布速度、基板温度与风刀，控制温度梯度，引入真空闪蒸。" },
        { n: "晶粒细碎与晶界复合",
          sign: "SEM 显示晶粒小于 200 nm，J_sc 与 FF 偏低。",
          cause: "成核密度过高，干燥速率过快。",
          fix: "引入 DMSO 配位或 MACl 添加剂，降低干燥速率，必要时溶剂退火。" }
      ]
    },
    {
      title: "钝化、C60、SnOx 与 ITO", c: "#5b93d6",
      items: [
        { n: "钝化层溶剂刻蚀钙钛矿",
          sign: "表面发白、组分偏移，V_oc 明显下降。",
          cause: "钝化层溶剂溶解了下层钙钛矿表面。",
          fix: "改用非溶剂或反溶剂体系，先做溶解性与浸润性测试再定工艺窗口。" },
        { n: "钝化层过厚形成势垒",
          sign: "FF 与 J_sc 同时下降，电子抽取受阻。",
          cause: "钝化剂浓度过高或涂布量偏大。",
          fix: "降低浓度并控制在 1–20 nm，用 XPS 或椭偏仪标定膜厚。" },
        { n: "C60 岛状生长与氧掺杂",
          sign: "电子抽取变差，串联电阻升高。",
          cause: "蒸镀速率过快，或腔体水汽与氧残留。",
          fix: "速率控制在 0.2–1 Å/s，加强抽真空与预熔，蒸镀后尽快进入 ALD。" },
        { n: "ALD SnOx 膜层不连续",
          sign: "湿热老化中快速衰减，出现界面扩散。",
          cause: "前驱体暴露或吹扫时间不足，循环数偏少。",
          fix: "延长吹扫时间、增加循环数，用 TEM 或 XPS 确认膜层连续性与厚度。" },
        { n: "ITO 溅射损伤下层",
          sign: "V_oc 与 FF 下降，界面缺陷密度升高。",
          cause: "高能粒子轰击 C60 与 SnOx，功率或靶基距设置不当。",
          fix: "降低溅射功率、增大靶基距，优化工作气压，必要时引入缓冲层。" }
      ]
    },
    {
      title: "互连、电极与封装", c: "#2fc0ae",
      items: [
        { n: "死区过宽拉低 GFF",
          sign: "组件效率明显低于同工艺小面积电池。",
          cause: "P1–P3 间距偏大，平台对准精度不足，光斑尺寸过大。",
          fix: "提高定位精度，优化光斑与划线间距，把死区控制在 300 µm 以内。" },
        { n: "P2 叠层刻蚀不净",
          sign: "填充因子下降，I-V 出现 S 形畸变，EL 亮度不均。",
          cause: "C60 与 SnOx 刻蚀阈值不同，参数未针对叠层优化。",
          fix: "分步验证各层刻蚀阈值，采用多道划线，刻蚀后测方阻确认导通。" },
        { n: "P3 切穿不足导致旁路",
          sign: "组件开压低于「子电池数 × 单片 V_oc」。",
          cause: "ITO 未完全切断，相邻子电池间存在导电搭接。",
          fix: "增加刻蚀深度与重复次数，用 EL 成像定位残留搭接点并回溯参数。" },
        { n: "碘化物迁移与界面腐蚀",
          sign: "界面电阻升高，FF 随老化衰减，EL 出现暗斑。",
          cause: "碘化物向 ITO 与电极界面扩散，阻挡层致密度不足。",
          fix: "提高 SnOx 致密度与厚度，优化 ALD 循环，强化边缘密封。" },
        { n: "水汽侵入与界面脱层",
          sign: "边缘发黑、界面起泡，湿热老化中效率持续下降。",
          cause: "边缘密封不完整，胶膜阻水性不足，层压界面存在初始缺陷。",
          fix: "采用 POE + 丁基橡胶双密封，层压前真空除气，控制交联度与残余应力。" }
      ]
    }
  ];

  /* 每项：n 名称 / tag 分类 / std 标准 / d 概述 / params 测试参数 /
     env 测试环境 / method 检测方法 / judge 评估标准 / focus 考查重点 / link 关联 */
  var TESTS = [
    {
      n: "目视检查与初始表征", tag: "基础检查", std: "IEC 61215-2 MQT 01 / MQT 02",
      d: "认证序列的第一步：外观检查与基础电性能标定，为后续全部老化测试提供判定基准。",
      params: [
        { k: "外观检查", v: "无破碎、裂纹、气泡、脱层、污渍" },
        { k: "光照强度", v: "1000 W/m² · AM1.5G" },
        { k: "温度", v: "25 ± 2 °C" },
        { k: "样品数量", v: "同批次 ≥ 8 块" }
      ],
      env: "实验室标准环境。组件先做初始稳定化（光照浸泡至输出稳定）；检查与测量在暗室或低反射环境进行，避免边缘遮挡与反射干扰。",
      method: "按 MQT 01 逐项目视检查正面、背面、边框、接线盒与标识；随后按 MQT 02 在 AAA 级太阳模拟器下测 I–V，记录 Pmax、Voc、Isc、FF 作为初始基准值。",
      judge: "无严重外观缺陷；参数记录完整且重复性良好（同组件重复测量偏差通常 < 1–2%）；建立基准值，供后续「衰减 ≤ 5%」判定使用。",
      focus: "确认样品状态与批次一致性，避免把来料缺陷误判为老化衰减。",
      link: "关联：来料 FTO 质量、层压工艺、边框与接线盒装配。"
    },
    {
      n: "I–V 与 MPP 追踪", tag: "基础电性能", std: "IEC 61215-2 MQT 02 · IEC 60904-1 / -3 / -9",
      d: "标准光照下的功率标定与最大功率点长期追踪，是全部老化测试的判定基准。",
      params: [
        { k: "光照强度", v: "1000 W/m² · AM1.5G" },
        { k: "温度", v: "25 ± 2 °C（组件温度）" },
        { k: "光谱", v: "AM1.5G，符合 IEC 60904-3" },
        { k: "设备等级", v: "AAA 级太阳模拟器（IEC 60904-9）" },
        { k: "扫描", v: "正扫 / 反扫，速率与延迟固定" }
      ],
      env: "暗室或低反射环境；组件温度由传感器监控并稳定在 25 °C；光强用标准电池校准；测试前按标准做光照稳定化，钙钛矿器件通常需要更长的 MPP 稳定时间。",
      method: "四线法采集 I–V 曲线（短路→开路），同步记录辐照度与温度，必要时按温度系数修正到 25 °C；分别做正扫、反扫与不同扫描速率；在最大功率点持续追踪并记录稳态功率与漂移。",
      judge: "各老化序列前后比较，Pmax 衰减 ≤ 初始值的 5%；曲线无异常台阶与 S 形畸变；正反扫偏差（滞回）与 MPP 漂移需记录，越小越稳定。",
      focus: "考查 Pmax、Voc、Isc、FF 的准确性与重复性；滞回反映离子迁移与界面极化，MPP 追踪反映真实工作点稳定性。",
      link: "关联：钙钛矿体相结晶、界面钝化、FTO/ITO 方阻与 P1–P3 互连质量。"
    },
    {
      n: "电致发光 EL", tag: "缺陷成像", std: "IEC TS 60904-13 · 配合 IEC 61215 各节点",
      d: "用发光图像定位组件内部的复合与互连缺陷，在认证序列各节点前后做对比成像。",
      params: [
        { k: "注入电流", v: "约 1.0 × Isc（或固定电流密度）" },
        { k: "成像波段", v: "900–1200 nm 近红外" },
        { k: "相机", v: "Si-CCD / InGaAs" },
        { k: "环境", v: "暗室，记录组件温度" }
      ],
      env: "暗室中成像；镜头、光圈、曝光时间与增益固定以保持批次可比；需记录注入电流、组件温度与全部曝光参数。",
      method: "对组件施加正向偏置电流（通常为 Isc 量级），用近红外相机拍摄发光图像；可与 I–V、可见光照片及红外热像叠加，定位暗斑、裂纹与互连异常。",
      judge: "无新增暗斑、暗线、裂纹或明显亮度不均；缺陷面积与位置变化需记录并与初始图像对比。",
      focus: "定位裂纹、针孔、死区、断栅、P2 刻蚀残留与互连搭接缺陷。",
      link: "关联：狭缝涂布针孔与咖啡环、激光划线 P1/P2/P3、互连搭接与封装前污染。"
    },
    {
      n: "绝缘与湿漏电流", tag: "电气安全", std: "IEC 61215-2 MQT 03 / MQT 04 · IEC 61730-2",
      d: "验证组件的电气绝缘强度与潮湿条件下的漏电安全，是安全认证的必测项。",
      params: [
        { k: "绝缘电压", v: "1000 V + 2 × Voc(STC)，直流，1 min" },
        { k: "湿漏电压", v: "≤ 500 V DC 或最大系统电压" },
        { k: "判定", v: "绝缘电阻 × 面积 ≥ 40 MΩ·m²（面积 > 0.1 m²）" },
        { k: "介质", v: "电解质溶液（湿漏电流测试）" }
      ],
      env: "绝缘测试在干燥环境进行；湿漏电流测试需将组件部分浸入电解质溶液或以喷淋使表面湿润，水温与环境温度按标准控制。",
      method: "MQT 03：将输出端短接，在短接点与边框/接地之间施加规定直流电压 1 min，测量绝缘电阻。MQT 04：把组件部分浸入电解质溶液，在输出端与溶液电极之间施加电压，测量漏电流并换算为绝缘电阻。",
      judge: "面积 > 0.1 m² 时绝缘电阻与面积之积 ≥ 40 MΩ·m²（面积 < 0.1 m² 时 ≥ 400 MΩ）；无击穿、无闪络。",
      focus: "考查封装绝缘、边缘密封与爬电距离，是高压系统安全的基础。",
      link: "关联：SnOx 阻挡层、封装材料绝缘性、边缘密封与接线盒绝缘。"
    },
    {
      n: "热斑耐久", tag: "安全性", std: "IEC 61215-2 MQT 09",
      d: "模拟局部遮挡下的最坏发热状态，验证组件不会因热斑造成烧毁。",
      params: [
        { k: "辐照度", v: "1000 W/m²（标准规定值）" },
        { k: "遮挡", v: "对最不利电池逐步加大遮挡" },
        { k: "风速", v: "< 2 m/s（近无风）" },
        { k: "判定温度", v: "被遮挡部位 ≤ 150 °C" }
      ],
      env: "稳态太阳模拟器或自然阳光下进行，环境温度按标准控制，风速低于 2 m/s 以避免额外散热；组件处于最不利电气工作状态。",
      method: "在标准辐照度下对选定电池逐步增加遮挡，寻找温度最高的遮挡比例；用红外热像与热电偶监测温度分布，稳定后记录最高温度；测试后复测 I–V 与 EL。",
      judge: "最高温度 ≤ 150 °C；无烧毁、开裂、变色或焊点熔融；Pmax 衰减 ≤ 5%。",
      focus: "评估局部遮挡下的发热安全性与旁路保护有效性，与子电池设计和旁路二极管配置直接相关。",
      link: "关联：旁路二极管配置、子电池宽度与互连设计、电池反向特性。"
    },
    {
      n: "旁路二极管热测试", tag: "安全性", std: "IEC 61215-2 MQT 18",
      d: "考核旁路二极管在过载电流下的发热与耐受能力，是组件早期失效的常见环节。",
      params: [
        { k: "电流", v: "1.25 × Isc" },
        { k: "施加时间", v: "1 h" },
        { k: "环境温度", v: "约 75 °C（试验箱内）" },
        { k: "判定", v: "二极管结温 ≤ 制造商上限（通常 200 °C）" },
        { k: "样品", v: "2021 版规定抽取 3 个二极管" }
      ],
      env: "组件置于恒温箱内并保持规定环境温度；测温点布置在二极管与接线盒关键位置；需注意接线盒遮挡对热像测量的影响。",
      method: "向被测旁路二极管通以 1.25 × Isc 的电流并保持 1 h，测量二极管结温（热像、热电偶或电气法）与外壳温度，记录温度-时间曲线；测试后检查二极管功能。",
      judge: "结温不超过制造商规定上限（通常 200 °C）；二极管无损坏且功能正常；Pmax 衰减 ≤ 5%，无局部烧蚀。",
      focus: "考查旁路二极管的散热设计与耐受能力，避免热斑保护失效引发烧毁。",
      link: "关联：接线盒散热设计、二极管选型、互连与灌封工艺。"
    },
    {
      n: "紫外预处理（紫外衰减）", tag: "紫外与光老化", std: "IEC 61215-2 MQT 10（UV Preconditioning）· 旧版 IEC 61215:2005 第 10.10 条",
      d: "用规定剂量的紫外光照射组件，考核封装材料与背板的光致降解，是序列 C（紫外 → 热循环 → 湿冻）的首道工序。",
      params: [
        { k: "组件温度", v: "60 ± 5 °C" },
        { k: "波长范围", v: "280–400 nm" },
        { k: "总剂量", v: "≥ 15 kWh/m²" },
        { k: "短波剂量", v: "280–320 nm 波段 ≥ 5 kWh/m²" },
        { k: "光源", v: "氙灯或紫外荧光灯，光谱受控" },
        { k: "电气状态", v: "开路（可选带电 / 偏压 UV 方案）" }
      ],
      env: "在紫外老化箱内进行，箱温控制使组件温度稳定在 60 ± 5 °C；样品表面清洁、无遮挡与积尘；紫外辐照度按波段实时计量，累计达到规定剂量后结束。",
      method: "用 280–400 nm 紫外光源均匀照射组件正面，分波段（280–320 nm 与 320–400 nm）实时累积辐照量；达到 15 kWh/m²（其中 280–320 nm ≥ 5 kWh/m²）后取出，做目视检查、EL 与 I–V 测试，再进入热循环与湿冻序列。",
      judge: "外观无新增加重缺陷（黄变、龟裂、粉化、脱层、气泡）；Pmax 衰减 ≤ 5%；EL 无新增暗斑；绝缘与湿漏电流合格。",
      focus: "考查封装胶膜、背板与涂层在紫外下的黄变、龟裂与降解，以及紫外是否诱发电池与界面性能衰减。对钙钛矿尤为关键：紫外会加速卤素迁移、界面缺陷与相分离；UV + 偏压 + 温度的带电紫外耦合更接近实际老化，UVID 的量化方法与专用标准仍在发展，此处的剂量与温度为 IEC 61215 认证序列的规定条件。",
      link: "关联：封装材料（POE / 丁基胶 / 背板）、SnOx 阻挡层、钝化层与钙钛矿界面在紫外下的稳定性。"
    },
    {
      n: "热循环", tag: "热机械可靠性", std: "IEC 61215-2 MQT 11",
      d: "-40 °C ⇄ +85 °C 循环 200 次，考核层间热膨胀失配与互连疲劳。",
      params: [
        { k: "温度范围", v: "-40 ± 2 °C ⇄ +85 ± 2 °C" },
        { k: "循环次数", v: "200 次" },
        { k: "升降温速率", v: "≤ 100 °C/h" },
        { k: "保温时间", v: "每个极端温度 ≥ 10 min" },
        { k: "电气条件", v: "组件温度 > 25 °C 时通入 STC 电流" }
      ],
      env: "环境试验箱内，组件自由放置、不加附加机械约束；箱内空气循环均匀，温度由组件附近传感器监控；200 次循环期间接线盒需按 2021 版要求增加配重。",
      method: "按标准温度曲线循环 200 次并全程记录温度曲线；中间节点与结束后做 I–V、EL、绝缘与湿漏电流测试。",
      judge: "Pmax 衰减 ≤ 5%；无裂纹、脱层、气泡等加重缺陷；绝缘电阻与湿漏电流合格。",
      focus: "考查玻璃、胶膜、功能层与电极之间的热膨胀失配，重点看裂纹、脱层与互连疲劳。",
      link: "关联：激光划线热影响区、层压残余应力、封装胶膜匹配与互连结构。"
    },
    {
      n: "湿冻循环", tag: "环境可靠性", std: "IEC 61215-2 MQT 12",
      d: "10 次循环：85 °C / 85% RH 吸湿后降至 -40 °C，考核吸湿结冰对封装的破坏。",
      params: [
        { k: "高温段", v: "85 ± 2 °C / 85 ± 5% RH，保持 20 h" },
        { k: "低温段", v: "-40 ± 2 °C，保持 ≥ 30 min" },
        { k: "降温", v: "由 85 °C 降至 -40 °C，按标准曲线（通常 ≤ 2 h）" },
        { k: "循环次数", v: "10 次" }
      ],
      env: "恒温恒湿箱内，组件按标准放置，避免冷凝水直接滴落；温湿度闭环控制并全程记录曲线。",
      method: "每个循环先做 85 °C / 85% RH 湿气浸润，再快速降温至 -40 °C 使渗入的水分结冰；10 次循环后做 I–V、EL、绝缘与湿漏电流测试。",
      judge: "Pmax 衰减 ≤ 5%；无脱层、开裂、气泡链等加重缺陷；绝缘与湿漏电流合格。",
      focus: "验证封装承受「吸湿—结冰」的能力，对钙钛矿组件的边缘密封与阻挡层尤其关键。",
      link: "关联：POE 胶膜、丁基橡胶边缘密封、SnOx 阻挡层与层压界面。"
    },
    {
      n: "湿热老化（双 85）", tag: "湿热可靠性", std: "IEC 61215-2 MQT 13",
      d: "85 °C / 85% RH × 1000 h，考核封装阻水与界面稳定性。",
      params: [
        { k: "温度", v: "85 ± 2 °C" },
        { k: "湿度", v: "85 ± 5% RH" },
        { k: "持续时间", v: "1000 h" },
        { k: "放置方式", v: "近似垂直，倾角 ≤ 10°" }
      ],
      env: "恒温恒湿试验箱内；组件以近似垂直方向放置（推荐倾角不超过 10°），保证表面充分暴露于循环空气，避免冷凝水直接滴落，组件之间保持间距。",
      method: "在 85 °C / 85% RH 下持续 1000 h，在 0、250、500、1000 h 等节点取出，测 I–V、EL、绝缘与外观。",
      judge: "Pmax 衰减 ≤ 5%；无边缘腐蚀、脱层、气泡等加重缺陷；绝缘电阻与湿漏电流合格。",
      focus: "考查高温高湿下封装阻水性与界面稳定性，钙钛矿对水汽与碘化物迁移尤其敏感。",
      link: "关联：SnOx 阻挡层致密度与厚度、POE 胶膜、丁基橡胶边缘密封和层压界面。"
    },
    {
      n: "机械载荷", tag: "机械可靠性", std: "IEC 61215-2 MQT 15",
      d: "风压 2400 Pa（正面与背面）与雪载 5400 Pa（正面），验证玻璃、边框与电池强度。",
      params: [
        { k: "风压载荷", v: "2400 Pa（正面与背面）" },
        { k: "雪载载荷", v: "5400 Pa（正面，末次循环）" },
        { k: "循环", v: "3 个循环，每次 1 h" },
        { k: "加载方式", v: "均匀分布载荷" }
      ],
      env: "组件按标准支撑方式固定，载荷通过气囊或配重均匀施加；加载速率与保持时间按标准执行，避免夹具造成局部点载荷。",
      method: "按 MQT 15 在正面与背面分别施加 2400 Pa 均匀载荷，做 3 个循环、每次 1 h；末次循环在正面施加 5400 Pa 雪载；加载前后测 I–V、EL 与绝缘。",
      judge: "无玻璃破裂、边框严重变形或脱层；Pmax 衰减 ≤ 5%；EL 无新增裂纹。",
      focus: "考查风压、雪载下玻璃、边框、胶膜与电池片的机械完整性，微裂纹会形成 EL 暗斑并降低功率。",
      link: "关联：玻璃 / 背玻璃选型、边框结构、层压工艺与组件支撑设计。"
    },
    {
      n: "冰雹冲击", tag: "机械可靠性", std: "IEC 61215-2 MQT 16",
      d: "用规定直径与速度的冰球冲击组件表面，验证抗冰雹能力。",
      params: [
        { k: "冰球直径", v: "25 mm（标准）" },
        { k: "冲击速度", v: "23.0 m/s" },
        { k: "冲击点", v: "标准规定的 11 个位置" },
        { k: "严苛等级", v: "35 mm / 27.2 m/s（高抗冰雹）" }
      ],
      env: "实验室环境，组件按标准支撑；冰球需在规定时间内使用以保证温度与强度，发射装置垂直对准冲击点。",
      method: "用气动装置将规定直径的冰球以规定速度垂直射向组件表面指定位置，依次冲击全部规定点位；测试后做目视检查、I–V、EL 与绝缘测试。",
      judge: "无裂纹、破碎、脱层；Pmax 衰减 ≤ 5%；绝缘合格。",
      focus: "验证玻璃与封装结构在冰雹冲击下的机械完整性。",
      link: "关联：玻璃厚度与钢化度、背玻璃、边框与封装结构。"
    },
    {
      n: "PID 电位诱导衰减", tag: "安全与 PID", std: "IEC TS 62804-1 · IEC 61215-2 MQT 21（2021 版新增）",
      d: "在高温高湿下施加系统电压，考核电位诱导衰减。",
      params: [
        { k: "温度 / 湿度", v: "60 °C / 85% RH（方法 A）；85 °C / 85% RH（严苛）" },
        { k: "电压", v: "系统电压（如 1000 V / 1500 V）" },
        { k: "持续时间", v: "96 h" },
        { k: "判定", v: "Pmax 衰减 ≤ 5%" }
      ],
      env: "恒温恒湿箱内，组件与接地金属板按标准布置（通常组件背面贴近接地板），施加直流偏压，使组件处于规定电位与温湿度条件。",
      method: "按 IEC TS 62804-1 在 60 °C / 85% RH 下对组件与接地之间施加系统电压（方法 A，96 h），前后测 I–V、EL 与绝缘；需要更严苛考核时采用 85 °C / 85% RH。",
      judge: "Pmax 衰减 ≤ 5%；EL 无新增暗斑与边缘退化；绝缘与湿漏电流合格。",
      focus: "考查高电压下离子迁移与封装绝缘的耐受能力，钙钛矿与薄膜组件的玻璃侧与边缘绝缘是关键。",
      link: "关联：SnOx 阻挡层、封装绝缘、边缘密封和电池与边框间的爬电距离。"
    }
  ];

  function renderQuality() {
    var html = "";
    QUALITY.forEach(function (g) {
      var items = g.items.map(function (it) {
        return '<details class="defect"><summary>' + it.n + "</summary>" +
          '<div class="defect-body">' +
            '<div class="defect-row"><span>现象</span><p>' + it.sign + "</p></div>" +
            '<div class="defect-row cause"><span>机理</span><p>' + it.cause + "</p></div>" +
            '<div class="defect-row fix"><span>对策</span><p>' + it.fix + "</p></div>" +
          "</div></details>";
      }).join("");
      html += '<section class="q-card"><div class="q-card-head">' +
        '<i class="q-dot" style="background:' + g.c + '"></i><h3>' + g.title + "</h3>" +
        '<span class="q-card-count">' + g.items.length + " 类</span></div>" + items + "</section>";
    });
    $("#qualityGrid").innerHTML = html;
    $("#testStrip").innerHTML =
      '<div class="strip-head"><span class="eyebrow">量产检测与认证清单</span>' +
        '<span class="strip-note">认证序列：基础表征 → I–V 与 EL → 紫外预处理 → 热循环 / 湿冻 / 湿热 → 机械与安全 → PID。以下条件按 IEC 61215-2 等认证标准给出，以标准现行版本与客户规范为准</span></div>' +
      '<div class="strip-grid">' +
      TESTS.map(function (t, i) {
        return '<details class="test-item"' + (i === 0 ? " open" : "") + ">" +
          "<summary>" +
            '<span class="test-idx">' + ("0" + (i + 1)).slice(-2) + "</span>" +
            '<span class="test-title"><b>' + t.n + "</b><em>" + t.tag + " · " + t.std + "</em></span>" +
            '<span class="test-toggle" aria-hidden="true"></span>' +
          "</summary>" +
          '<div class="test-body">' +
            '<p class="test-lead">' + t.d + "</p>" +
            '<div class="test-params">' + (t.params || []).map(function (p) {
              return '<div class="test-param"><span>' + p.k + "</span><b>" + p.v + "</b></div>";
            }).join("") + "</div>" +
            '<div class="test-row"><span>测试环境</span><p>' + t.env + "</p></div>" +
            '<div class="test-row"><span>检测方法</span><p>' + t.method + "</p></div>" +
            '<div class="test-row judge"><span>评估标准</span><p>' + t.judge + "</p></div>" +
            '<div class="test-row focus"><span>考查重点</span><p>' + t.focus + "</p></div>" +
            '<p class="test-link">' + t.link + "</p>" +
          "</div></details>";
      }).join("") + "</div>";
  }
  renderQuality();

  /* ---------------------------------------------------------
     钙钛矿组分调控与带隙
     ABX3：A 位阳离子 FA / MA / Cs，X 位卤素 I / Br / Cl，B 位固定为 Pb
     --------------------------------------------------------- */
  /* 端元带隙（eV，文献近似值）：Eg[A][X] */
  var COMP_EG = {
    FA: { I: 1.48, Br: 2.23, Cl: 2.88 },
    MA: { I: 1.57, Br: 2.30, Cl: 3.02 },
    Cs: { I: 1.73, Br: 2.36, Cl: 3.06 }
  };

  /* 卤素两两之间的弯曲（bowing）系数，用于非线性的带隙修正 */
  var COMP_BOW = { "I|Br": 0.25, "I|Cl": 0.55, "Br|Cl": 0.30 };

  /* 经验离子半径（Å），用于估算 Goldschmidt 容差因子 */
  var COMP_R = { FA: 2.53, MA: 2.17, Cs: 1.88, Pb: 1.19, I: 2.20, Br: 1.96, Cl: 1.81 };

  var COMP_A = [
    { id: "FA", short: "FA", name: "甲脒 FA⁺", c: "#d2507a", note: "容差因子大、带隙最低；纯相 α 相室温亚稳" },
    { id: "MA", short: "MA", name: "甲铵 MA⁺", c: "#e0a53f", note: "促进结晶、薄膜致密；热稳定性差" },
    { id: "Cs", short: "Cs", name: "铯 Cs⁺", c: "#5b93d6", note: "收缩晶格、稳定 α 相；过量易析出 δ 相" }
  ];
  var COMP_X = [
    { id: "I", short: "I", name: "碘 I⁻", c: "#6fbf73", note: "带隙最低、吸收边最宽" },
    { id: "Br", short: "Br", name: "溴 Br⁻", c: "#e0934a", note: "抬高带隙；过量易卤素相分离" },
    { id: "Cl", short: "Cl", name: "氯 Cl⁻", c: "#8fd0c4", note: "显著抬高带隙；易挥发，少量作结晶助剂" }
  ];
  var COMP_A_KEYS = ["FA", "MA", "Cs"];
  var COMP_X_KEYS = ["I", "Br", "Cl"];

  /* 吸收极限短路电流上限（mA/cm²）随带隙的经验数据，用于线性插值 */
  var COMP_JSC = [
    [1.40, 28.0], [1.48, 26.5], [1.55, 25.0], [1.60, 24.0], [1.65, 23.0],
    [1.70, 22.0], [1.75, 20.5], [1.80, 19.0], [1.85, 17.5], [1.90, 16.0],
    [2.00, 14.0], [2.10, 12.0], [2.20, 10.0], [2.30, 8.5], [2.40, 7.0],
    [2.60, 5.0], [2.90, 3.0]
  ];

  /* 常用组分快捷预设：权重为相对比例，自动归一化 */
  var COMP_PRESETS = [
    { tag: "基准", w: { A: { FA: 100, MA: 0, Cs: 0 }, X: { I: 100, Br: 0, Cl: 0 } } },
    { tag: "相稳定", w: { A: { FA: 90, MA: 0, Cs: 10 }, X: { I: 100, Br: 0, Cl: 0 } } },
    { tag: "混合阳离子", w: { A: { FA: 50, MA: 50, Cs: 0 }, X: { I: 100, Br: 0, Cl: 0 } } },
    { tag: "叠层顶电池", w: { A: { FA: 80, MA: 0, Cs: 20 }, X: { I: 65, Br: 35, Cl: 0 } } },
    { tag: "宽带隙", w: { A: { FA: 70, MA: 0, Cs: 30 }, X: { I: 60, Br: 40, Cl: 0 } } }
  ];

  var COMP_REGIMES = [
    { max: 1.55, id: "narrow", name: "窄带隙 · 单结首选", tone: "teal" },
    { max: 1.70, id: "optimal", name: "中带隙 · 单结 / 叠层", tone: "blue" },
    { max: 1.90, id: "wide", name: "宽带隙 · 叠层顶电池", tone: "magenta" },
    { max: 99, id: "ultra", name: "超宽带隙", tone: "amber" }
  ];

  var COMP_REGIME_INFO = {
    narrow: {
      pros: [
        "吸收边最宽，可吸收更多低能光子，短路电流潜力最高。",
        "接近单结钙钛矿理论最优带隙区间，单结效率上限高。",
        "适合作单结电池，也可作叠层底电池。"
      ],
      cons: [
        "开路电压相对偏低，对非辐射复合更敏感。",
        "带隙越窄，对体相与界面缺陷的容忍度越低。"
      ],
      use: "单结电池首选；作叠层底电池需与顶电池电流匹配。"
    },
    optimal: {
      pros: [
        "开路电压与短路电流平衡，兼顾效率与工艺容差。",
        "与 NiOx / SAM 空穴侧、C60 电子侧的能级匹配较好。",
        "相稳定性与成膜质量较容易同时兼顾。"
      ],
      cons: [
        "对相纯度与卤素均匀性仍然敏感。",
        "作叠层顶电池时带隙偏低，电流难以与硅底电池匹配。"
      ],
      use: "单结电池最优区间；叠层应用中偏窄。"
    },
    wide: {
      pros: [
        "开路电压明显提高，Voc 上限随带隙上升。",
        "是钙钛矿 / 硅叠层顶电池的标准区间（1.65–1.80 eV）。",
        "可制作半透明与彩色组件。"
      ],
      cons: [
        "吸收边蓝移，短路电流下降，需与底电池电流匹配。",
        "含 Br 较多，光照与热应力下易发生卤素相分离。",
        "结晶动力学改变，成膜与相纯度控制难度上升。"
      ],
      use: "叠层顶电池；半透明与彩色组件。"
    },
    ultra: {
      pros: [
        "开路电压很高，串接后可获得较高组件电压。",
        "适合室内弱光、叠层顶电池与半透明场景。"
      ],
      cons: [
        "吸收不足，短路电流大幅下降，单结效率受限。",
        "卤素相分离与相稳定性风险最高。",
        "对膜厚与光学设计更敏感。"
      ],
      use: "叠层顶电池、室内光伏、半透明或彩色组件；不适合高效单结。"
    }
  };

  var COMP_TONE_C = { teal: "#2fc0ae", blue: "#5b93d6", magenta: "#d2507a", amber: "#f2b230" };
  var COMP_REGIME_RANGE = {
    narrow: "≤ 1.55 eV",
    optimal: "1.55 – 1.70 eV",
    wide: "1.70 – 1.90 eV",
    ultra: "> 1.90 eV"
  };

  /* 示例对比：仅改变 A 位阳离子 */
  var COMP_CMP = [
    { name: "FAPbI₃",
      A: { FA: 1, MA: 0, Cs: 0 }, X: { I: 1, Br: 0, Cl: 0 },
      phase: "光活性 α 黑相在室温处于亚稳态，容易自发转变成非光活性 δ 黄相，长期相纯度依赖添加剂与界面工程。",
      film: "结晶速率较慢、晶粒较大，对干燥与湿度敏感，容易残留 δ 相并出现厚度不均。",
      dev: "初始效率与短路电流高，但相转变带来稳定性风险，湿热与光照下衰减更快。" },
    { name: "FA₀.₉Cs₀.₁PbI₃",
      A: { FA: 0.9, MA: 0, Cs: 0.1 }, X: { I: 1, Br: 0, Cl: 0 },
      phase: "Cs 收缩晶格、降低容差因子并引入微应变，抑制 δ 相生成，稳定 α 黑相。",
      film: "Cs 加快结晶、细化晶粒并提高致密性，δ 相与针孔减少，成膜工艺窗口更宽。",
      dev: "带隙略升使开路电压略高、短路电流略降；相稳定性提升通常明显改善湿热与光照下的长期稳定性，综合表现优于纯 FAPbI₃。" }
  ];

  var compW = { A: { FA: 90, MA: 0, Cs: 10 }, X: { I: 100, Br: 0, Cl: 0 } };

  function compNorm(obj, keys) {
    var sum = 0, out = {};
    keys.forEach(function (k) { sum += Math.max(0, obj[k] || 0); });
    if (sum <= 0) {
      keys.forEach(function (k) { out[k] = 0; });
      out[keys[0]] = 1;
      return out;
    }
    keys.forEach(function (k) { out[k] = Math.max(0, obj[k] || 0) / sum; });
    return out;
  }

  function compEg(fA, fX) {
    var egA = {};
    COMP_X_KEYS.forEach(function (h) {
      var v = 0;
      COMP_A_KEYS.forEach(function (a) { v += (fA[a] || 0) * COMP_EG[a][h]; });
      egA[h] = v;
    });
    var eg = 0;
    COMP_X_KEYS.forEach(function (h) { eg += (fX[h] || 0) * egA[h]; });
    var bow = 0;
    for (var i = 0; i < COMP_X_KEYS.length; i++) {
      for (var j = i + 1; j < COMP_X_KEYS.length; j++) {
        bow += COMP_BOW[COMP_X_KEYS[i] + "|" + COMP_X_KEYS[j]] *
          (fX[COMP_X_KEYS[i]] || 0) * (fX[COMP_X_KEYS[j]] || 0);
      }
    }
    return eg - bow;
  }

  function compTolerance(fA, fX) {
    var rA = 0, rX = 0;
    COMP_A_KEYS.forEach(function (a) { rA += (fA[a] || 0) * COMP_R[a]; });
    COMP_X_KEYS.forEach(function (h) { rX += (fX[h] || 0) * COMP_R[h]; });
    return (rA + rX) / (Math.SQRT2 * (COMP_R.Pb + rX));
  }

  function compJsc(eg) {
    var t = COMP_JSC;
    if (eg <= t[0][0]) return t[0][1];
    for (var i = 0; i < t.length - 1; i++) {
      if (eg >= t[i][0] && eg <= t[i + 1][0]) {
        var f = (eg - t[i][0]) / (t[i + 1][0] - t[i][0]);
        return t[i][1] + (t[i + 1][1] - t[i][1]) * f;
      }
    }
    return t[t.length - 1][1];
  }

  function compRegime(eg) {
    for (var i = 0; i < COMP_REGIMES.length; i++) if (eg <= COMP_REGIMES[i].max) return COMP_REGIMES[i];
    return COMP_REGIMES[COMP_REGIMES.length - 1];
  }

  function compSub(s) {
    var map = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
    return String(s).replace(/[0-9]/g, function (d) { return map[d]; });
  }

  function compNum(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    if (s === "1") return "";
    if (s === "0") return null;
    return s;
  }

  function compFormula(fA, fX) {
    var s = "";
    COMP_A.forEach(function (a) {
      var n = compNum(fA[a.id] || 0);
      if (n === null) return;
      s += a.short + (n ? compSub(n) : "");
    });
    s += "Pb";
    var xs = "";
    var nx = 0;
    COMP_X.forEach(function (x) {
      var n = compNum(fX[x.id] || 0);
      if (n === null) return;
      nx++;
      xs += x.short + (n ? compSub(n) : "");
    });
    if (!nx) xs = "I";
    s += (nx > 1 ? "(" + xs + ")" : xs) + compSub("3");
    return s;
  }

  function compAssess(fA, fX, eg) {
    var cs = fA.Cs, fa = fA.FA, ma = fA.MA, br = fX.Br, cl = fX.Cl;
    var rg = compRegime(eg);
    var vocMax = eg - 0.45, jscMax = compJsc(eg), lam = 1240 / eg;

    /* 相转变与相稳定性 */
    var phase = { tone: "good", head: "相区稳定", items: [] };
    if (fa > 0.5 && cs < 0.03) {
      phase.tone = "warn"; phase.head = "α 黑相亚稳";
      phase.items.push("接近纯 FAPbI₃：光活性 α 相在室温下亚稳，容易自发转变成非光活性 δ 黄相。");
      phase.items.push("对湿度、温度与退火历史敏感，放置与老化过程中相纯度可能下降。");
    } else if (cs >= 0.03 && cs < 0.2) {
      phase.tone = "good"; phase.head = "Cs 稳定 α 黑相";
      phase.items.push("少量 Cs（约 5–15%）收缩晶格、降低容差因子，抑制 δ 相生成，稳定 α 黑相。");
      phase.items.push("FA 与 Cs 的尺寸差异带来微应变，反而有助于抑制相转变。");
      phase.items.push("这是 FA 基高效电池最常用、也最稳妥的相稳定策略。");
    } else if (cs >= 0.2 && cs < 0.35) {
      phase.tone = "warn"; phase.head = "接近 δ 相边界";
      phase.items.push("Cs 含量偏高：α 相更稳定，但容差因子下降，已接近 δ 黄相形成边界。");
      phase.items.push("退火温度、升温速率与湿度的工艺窗口收窄，鲁棒性下降。");
    } else if (cs >= 0.35) {
      phase.tone = "bad"; phase.head = "Cs 富集 · 易析出 δ 相";
      phase.items.push("Cs 过多时（尤其接近 CsPbI₃）黑相在室温不稳定，容易转成 δ 黄相。");
      phase.items.push("可能出现 Cs 与 FA 的相分离，形成带隙不同的混合相。");
    }
    if (ma >= 0.3) {
      if (phase.tone === "good") phase.tone = "warn";
      phase.items.push("MA 含量较高：MA⁺ 热稳定性差，高温退火与长期老化中易挥发并引发降解。");
    }
    if (br >= 0.2) {
      if (phase.tone === "good") phase.tone = "warn";
      phase.items.push("含 Br 较高：光照与热应力下易发生卤素相分离（Hoke 效应），形成富碘低带隙相。");
    }
    if (cl >= 0.05) {
      phase.items.push("Cl 掺入：Cl 在退火中易挥发，少量可改善结晶，残留 Cl 会改变相组成与带隙。");
    }
    if (!phase.items.length) phase.items.push("当前组分处于较宽泛的稳定相区。");

    /* 成膜质量 */
    var film = { tone: "good", head: "结晶细化 · 致密", items: [] };
    if (cs < 0.03) {
      film.tone = "warn"; film.head = "结晶慢 · 窗口窄";
      film.items.push("形核与结晶速率较慢，晶粒尺寸大，但覆盖率与相纯度对干燥条件敏感。");
      film.items.push("大面积狭缝涂布下容易残留 δ 相或出现厚度不均。");
    } else if (cs < 0.2) {
      film.tone = "good"; film.head = "致密性提升";
      film.items.push("Cs 掺入加快结晶、细化晶粒并改善致密性，针孔与 δ 相明显减少。");
      film.items.push("工艺窗口相对更宽，适合向大面积狭缝涂布放大。");
    } else if (cs < 0.35) {
      film.tone = "warn"; film.head = "结晶偏快 · 应力上升";
      film.items.push("结晶进一步加快、晶粒更细；过快的结晶容易留下残余应力与晶界缺陷。");
      film.items.push("覆盖率与均匀性可能下降，需要更精细的干燥与退火控制。");
    } else {
      film.tone = "bad"; film.head = "成膜困难 · 易析出 δ 相";
      film.items.push("Cs 富集使结晶过快，薄膜容易出现针孔与 δ 相析出，成膜质量与均匀性变差。");
    }
    if (ma >= 0.3) film.items.push("MA 有助于形成致密、平整的薄膜，是常用的结晶促进剂，代价是热稳定性。");
    if (br >= 0.2) film.items.push("Br 掺入改变溶解度与结晶动力学，容易造成成分偏析与形貌不均匀。");
    if (cl > 0.005 && cl < 0.1) film.items.push("少量 Cl（如 MACl 添加剂）可显著改善结晶与取向，是常用的成膜助剂。");
    film.items.push("大面积放大时，结晶速率越快，对风场与干燥均匀性的要求越高。");

    /* 器件性能 */
    var dev = { tone: "good", head: "性能平衡", items: [] };
    dev.items.push("经验 Voc 上限 ≈ Eg − 0.45 V，当前约 " + vocMax.toFixed(2) + " V；吸收边约 " + Math.round(lam) + " nm。");
    dev.items.push("吸收极限短路电流上限约 " + jscMax.toFixed(1) + " mA/cm²，随带隙升高而下降。");
    if (rg.id === "narrow") {
      dev.items.push("窄带隙带来高短路电流，是单结电池的理想区间，开路电压相对偏低。");
    } else if (rg.id === "optimal") {
      dev.items.push("Voc 与 Jsc 平衡，兼顾单结效率与工艺容差。");
    } else if (rg.id === "wide") {
      dev.tone = rg.tone; dev.head = "高 Voc · 叠层顶电池";
      dev.items.push("开路电压显著提高，适合作为钙钛矿 / 硅叠层顶电池；短路电流下降，需与底电池电流匹配。");
    } else {
      dev.tone = rg.tone; dev.head = "超宽带隙 · 电流受限";
      dev.items.push("Voc 很高但吸收不足、Jsc 大幅下降，主要用于叠层顶电池、室内光伏或半透明 / 彩色组件。");
    }
    if (cs >= 0.03 && cs < 0.2) dev.items.push("相稳定性提升会直接改善器件在湿热与光照下的长期稳定性。");
    if (br >= 0.2) dev.items.push("卤素相分离会造成 Voc 与 FF 在老化过程中衰减。");
    if (ma >= 0.3) dev.items.push("热稳定性下降会缩短器件在高温工况下的寿命。");

    return { phase: phase, film: film, dev: dev, rg: rg, voc: vocMax, jsc: jscMax, lam: lam };
  }

  function compSetGroup(grp, id, v) {
    var keys = grp === "A" ? COMP_A_KEYS : COMP_X_KEYS;
    v = Math.round(Math.max(0, Math.min(100, v)));
    var others = keys.filter(function (k) { return k !== id; });
    var oldSum = 0;
    others.forEach(function (k) { oldSum += compW[grp][k]; });
    var rest = 100 - v, a = {}, i;
    a[id] = v;
    if (oldSum <= 0) {
      others.forEach(function (k) { a[k] = Math.round(rest / others.length); });
    } else {
      others.forEach(function (k) { a[k] = Math.round(rest * compW[grp][k] / oldSum); });
    }
    var tot = 0;
    keys.forEach(function (k) { tot += a[k]; });
    var diff = 100 - tot;
    if (diff !== 0) {
      var tgt = others.slice().sort(function (x, y) { return a[y] - a[x]; })[0];
      a[tgt] = Math.max(0, a[tgt] + diff);
    }
    keys.forEach(function (k) { compW[grp][k] = a[k]; });
    compSync();
  }

  function compSliderRow(grp, sp) {
    return '<label class="comp-row">' +
      '<span class="comp-row-head">' +
        '<span class="comp-dot" style="background:' + sp.c + '"></span>' +
        '<b>' + sp.short + '</b>' +
        '<em title="' + sp.name + '">' + sp.note + '</em>' +
        '<span class="comp-pct" id="compPct' + grp + sp.id + '">0%</span>' +
      "</span>" +
      '<input class="comp-range" type="range" min="0" max="100" step="1" value="0" ' +
        'data-grp="' + grp + '" data-id="' + sp.id + '" aria-label="' + sp.short + ' 相对比例">' +
    "</label>";
  }

  function compBuild() {
    var ed = $("#compEditor");
    if (!ed) return;
    ed.innerHTML =
      '<div class="comp-sec">' +
        '<div class="comp-sec-head"><span class="eyebrow">A 位阳离子</span>' +
          '<span class="comp-sec-note">拖动滑块改变相对比例，自动归一化</span></div>' +
        '<div class="comp-sliders">' + COMP_A.map(function (a) { return compSliderRow("A", a); }).join("") + "</div>" +
        '<div class="comp-bar-track" id="compABar"></div>' +
      "</div>" +
      '<div class="comp-sec">' +
        '<div class="comp-sec-head"><span class="eyebrow">X 位卤素</span>' +
          '<span class="comp-sec-note">I / Br / Cl 的比例决定带隙高低</span></div>' +
        '<div class="comp-sliders">' + COMP_X.map(function (x) { return compSliderRow("X", x); }).join("") + "</div>" +
        '<div class="comp-bar-track" id="compXBar"></div>' +
      "</div>" +
      '<div class="comp-actions">' +
        '<button class="comp-btn is-solid" type="button" data-comp-preset="0">载入 FAPbI₃</button>' +
        '<button class="comp-btn is-solid" type="button" data-comp-preset="1">载入 FA₀.₉Cs₀.₁PbI₃</button>' +
        '<button class="comp-btn" type="button" data-comp-pvk="1">查看 PVK 涂布工序</button>' +
      "</div>";

    ed.addEventListener("input", function (e) {
      var r = e.target;
      if (!r || !r.classList || !r.classList.contains("comp-range")) return;
      compSetGroup(r.dataset.grp, r.dataset.id, +r.value);
    });
    ed.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var p = t.closest("[data-comp-preset]");
      if (p) { compLoadPreset(+p.dataset.compPreset); return; }
      if (t.closest("[data-comp-pvk]")) {
        setView("flow");
        goStep(3);
        var st = $(".stage");
        if (st) st.scrollTop = 0;
        if (window.scrollTo) window.scrollTo(0, 0);
      }
    });
  }

  function compLoadPreset(i) {
    var p = COMP_PRESETS[i];
    if (!p) return;
    COMP_A_KEYS.forEach(function (k) { compW.A[k] = p.w.A[k] || 0; });
    COMP_X_KEYS.forEach(function (k) { compW.X[k] = p.w.X[k] || 0; });
    compSync();
  }

  function compRenderPresets() {
    var el = $("#compPresets");
    if (!el) return;
    el.innerHTML =
      '<span class="eyebrow">快捷预设 · 点击即可载入</span>' +
      '<div class="comp-preset-list">' + COMP_PRESETS.map(function (p, i) {
        var fA = compNorm(p.w.A, COMP_A_KEYS);
        var fX = compNorm(p.w.X, COMP_X_KEYS);
        var eg = compEg(fA, fX);
        return '<button class="comp-preset" type="button" data-comp-preset="' + i + '">' +
          '<span class="comp-preset-name">' + compFormula(fA, fX) + "</span>" +
          '<span class="comp-preset-meta"><em>' + p.tag + "</em><b>" + eg.toFixed(2) + " eV</b></span>" +
        "</button>";
      }).join("") + "</div>";
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-comp-preset]") : null;
      if (b) compLoadPreset(+b.dataset.compPreset);
    });
  }

  function compRenderRegimes(activeId) {
    var el = $("#compRegimes");
    if (!el) return;
    el.innerHTML =
      '<div class="comp-regimes-head"><span class="eyebrow">不同带隙的优缺点</span>' +
        '<span class="comp-impact-note">高亮卡片为当前组分所处区间</span></div>' +
      '<div class="comp-regime-grid">' + COMP_REGIMES.map(function (rg) {
        var info = COMP_REGIME_INFO[rg.id];
        var on = rg.id === activeId;
        return '<div class="comp-regime-card' + (on ? " is-on" : "") + '" style="border-top-color:' +
            (COMP_TONE_C[rg.tone] || "#333c48") + '">' +
          '<div class="comp-regime-card-top"><h4>' + rg.name + "</h4>" +
            (on ? '<span class="comp-regime-on">当前</span>' : "") + "</div>" +
          '<span class="comp-regime-range">' + COMP_REGIME_RANGE[rg.id] + "</span>" +
          '<div class="comp-regime-sect pros"><b>优点</b><ul>' +
            info.pros.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>" +
          '<div class="comp-regime-sect cons"><b>缺点</b><ul>' +
            info.cons.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>" +
          '<p class="comp-regime-use">适用：' + info.use + "</p>" +
        "</div>";
      }).join("") + "</div>";
  }

  function compRenderCompare() {
    var el = $("#compCompare");
    if (!el) return;
    el.innerHTML =
      '<div class="comp-compare-head"><span class="eyebrow">示例对比 · 加入 Cs 前后</span>' +
        '<span class="comp-impact-note">同一 Pb–I 骨架，只改变 A 位阳离子</span></div>' +
      '<div class="comp-cmp">' + COMP_CMP.map(function (c, i) {
        var eg = compEg(c.A, c.X);
        return '<div class="comp-cmp-card">' +
          "<h3>" + c.name + "</h3>" +
          '<div class="comp-cmp-eg"><b>' + eg.toFixed(2) + '</b><span>eV · 吸收边 ' + Math.round(1240 / eg) + " nm</span></div>" +
          '<div class="comp-cmp-row"><span>相转变</span><p>' + c.phase + "</p></div>" +
          '<div class="comp-cmp-row"><span>成膜质量</span><p>' + c.film + "</p></div>" +
          '<div class="comp-cmp-row"><span>器件性能</span><p>' + c.dev + "</p></div>" +
          '<button class="comp-btn comp-cmp-btn" type="button" data-cmp="' + i + '">载入此组分</button>' +
        "</div>";
      }).join("") + "</div>";
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-cmp]") : null;
      if (!b) return;
      var c = COMP_CMP[+b.dataset.cmp];
      COMP_A_KEYS.forEach(function (k) { compW.A[k] = Math.round((c.A[k] || 0) * 100); });
      COMP_X_KEYS.forEach(function (k) { compW.X[k] = Math.round((c.X[k] || 0) * 100); });
      compSync();
    });
  }

  function compBar(id, list, frac, keys) {
    var el = $(id);
    if (!el) return;
    el.innerHTML = keys.map(function (k) {
      var f = frac[k] || 0;
      if (f <= 0.003) return "";
      var sp = null;
      list.forEach(function (s) { if (s.id === k) sp = s; });
      if (!sp) return "";
      return '<span class="comp-seg" style="width:' + (f * 100).toFixed(2) + "%;background:" + sp.c + '">' +
        (f >= 0.14 ? "<b>" + sp.short + "</b>" : "") + "</span>";
    }).join("");
  }

  function compSync() {
    var ed = $("#compEditor");
    if (!ed) return;
    var fA = compNorm(compW.A, COMP_A_KEYS);
    var fX = compNorm(compW.X, COMP_X_KEYS);
    var eg = compEg(fA, fX);

    $$(".comp-range", ed).forEach(function (r) {
      var v = compW[r.dataset.grp][r.dataset.id];
      if (+r.value !== v) r.value = v;
      var pct = $("#compPct" + r.dataset.grp + r.dataset.id);
      if (pct) pct.textContent = v + "%";
    });
    compBar("#compABar", COMP_A, fA, COMP_A_KEYS);
    compBar("#compXBar", COMP_X, fX, COMP_X_KEYS);

    var as = compAssess(fA, fX, eg);
    var rg = as.rg;
    var tol = compTolerance(fA, fX);
    var tolTone = tol >= 0.95 && tol <= 1.05 ? "is-good" : (tol >= 0.9 && tol <= 1.1 ? "is-warn" : "is-bad");
    var pos = Math.max(0, Math.min(100, (eg - 1.30) / (2.40 - 1.30) * 100));

    compRenderRegimes(rg.id);

    $("#compReadout").innerHTML =
      '<div class="comp-eg-card">' +
        '<span class="eyebrow">估算带隙 Eg</span>' +
        '<div class="comp-eg-val"><b>' + eg.toFixed(2) + '</b><i>eV</i></div>' +
        '<div class="comp-eg-formula">' + compFormula(fA, fX) + "</div>" +
        '<span class="comp-eg-regime tone-' + rg.tone + '">' + rg.name + "</span>" +
      "</div>" +
      '<div class="comp-metrics">' +
        '<div class="comp-metric"><span>吸收边 λ</span><b>' + Math.round(as.lam) + " nm</b></div>" +
        '<div class="comp-metric"><span>Voc 上限</span><b>' + as.voc.toFixed(2) + " V</b></div>" +
        '<div class="comp-metric"><span>Jsc 上限</span><b>' + as.jsc.toFixed(1) + " mA/cm²</b></div>" +
        '<div class="comp-metric ' + tolTone + '"><span>容差因子 t</span><b>' + tol.toFixed(3) + "</b></div>" +
      "</div>" +
      '<div class="comp-scale">' +
        '<div class="comp-scale-wrap">' +
          '<div class="comp-scale-track">' +
            '<span class="comp-zone z1" style="left:0%;width:22.7%"><b>窄带隙</b></span>' +
            '<span class="comp-zone z2" style="left:22.7%;width:13.7%"><b>中带隙</b></span>' +
            '<span class="comp-zone z3" style="left:36.4%;width:18.1%"><b>宽带隙 · 叠层</b></span>' +
            '<span class="comp-zone z4" style="left:54.5%;width:45.5%"><b>超宽带隙</b></span>' +
          "</div>" +
          '<i class="comp-mark" style="left:' + pos.toFixed(2) + '%"></i>' +
        "</div>" +
        '<div class="comp-scale-axis">' +
          [1.30, 1.55, 1.70, 1.90, 2.40].map(function (v) {
            var p = (v - 1.30) / (2.40 - 1.30) * 100;
            return '<span class="comp-tick" style="left:' + p.toFixed(2) + '%">' + v.toFixed(2) + "</span>";
          }).join("") +
        "</div>" +
      "</div>";

    var titles = ["相转变与相稳定性", "成膜质量", "器件性能"];
    $("#compImpact").innerHTML =
      '<div class="comp-impact-head"><span class="eyebrow">组分变化的影响链</span>' +
        '<span class="comp-impact-note">组分 → 相转变 / 成膜 → 器件性能</span></div>' +
      '<div class="comp-impact-grid">' +
        [as.phase, as.film, as.dev].map(function (b, i) {
          return '<div class="comp-impact-card tone-' + b.tone + '">' +
            '<div class="comp-impact-card-head"><b>' + titles[i] + "</b>" +
              '<span class="comp-tag tone-' + b.tone + '">' + b.head + "</span></div>" +
            '<ul class="comp-list">' + b.items.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
          "</div>";
        }).join("") +
      "</div>";
  }

  compBuild();
  compRenderPresets();
  compRenderCompare();
  compSync();

  /* ---------------------------------------------------------
     视图切换与键盘
     --------------------------------------------------------- */
  var VIEWS = ["flow", "stack", "interconnect", "quality", "comp"];

  function setView(name) {
    $$(".view").forEach(function (v) { v.classList.toggle("is-active", v.id === "view-" + name); });
    $$(".tab").forEach(function (t) {
      var on = t.dataset.view === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
    });
    if (location.hash.slice(1) !== name) history.replaceState(null, "", "#" + name);
  }

  $$(".tab").forEach(function (t) {
    t.addEventListener("click", function () { setView(t.dataset.view); });
  });

  var initialView = location.hash.replace("#", "");
  if (VIEWS.indexOf(initialView) > -1) setView(initialView);
  window.addEventListener("hashchange", function () {
    var v = location.hash.replace("#", "");
    if (VIEWS.indexOf(v) > -1) setView(v);
  });

  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, textarea")) return;
    if (!$("#view-flow").classList.contains("is-active")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goStep(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goStep(current - 1); }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9 && !e.metaKey && !e.ctrlKey && !e.altKey) goStep(n - 1);
    if (e.key === "0") goStep(9);
  });

  /* ---------------------------------------------------------
     钙钛矿知识搜索：站内知识库 + 网页搜索
     --------------------------------------------------------- */
  var KB_CATS = ["器件结构", "制备工艺", "互连组件", "材料化学", "缺陷失效", "测试标准", "产业前沿"];

  var KB = [
    { c: "器件结构", t: "钙钛矿太阳能电池是什么", k: ["钙钛矿", "太阳能电池", "光伏", "原理", "效率"], s: "以有机—无机杂化钙钛矿为吸光层，通过光伏效应把光转成电。单结认证效率已超过 26%，钙钛矿/硅叠层已超过 34%，是效率提升最快的光伏技术路线之一。", go: { view: "stack" } },
    { c: "器件结构", t: "反式 p–i–n 结构", k: ["p-i-n", "反式", "倒置", "结构", "n-i-p", "正式"], s: "本项目采用反式结构：光从 FTO 玻璃侧入射，底部 FTO / NiOx / SAM 为空穴侧，顶部 C60 / SnOx / ITO 为电子侧。相比正式 n–i–p，反式结构工艺温度低、迟滞小，便于叠层。", go: { view: "stack", layer: 0 } },
    { c: "器件结构", t: "FTO 导电玻璃基底", k: ["FTO", "TCO", "方阻", "雾度", "玻璃", "基底", "透光"], s: "掺氟二氧化锡透明导电膜，方阻通常 7–15 Ω/sq、雾度低于 3%，玻璃厚 1.1–2.2 mm，FTO 层 300–600 nm。它同时是底部前电极和透光窗口。", go: { view: "stack", layer: 0 } },
    { c: "器件结构", t: "NiOx 空穴传输层", k: ["NiOx", "氧化镍", "空穴", "HTL", "PVD", "溅射"], s: "磁控溅射的氧化镍薄膜，厚 10–30 nm，抽取空穴并阻挡电子，同时为 SAM 提供锚定表面。Ni³⁺/Ni²⁺ 比例与功函数决定能级匹配。", go: { view: "flow", step: 1 } },
    { c: "器件结构", t: "SAM 自组装单分子层", k: ["SAM", "自组装", "单分子", "2PACz", "MeO-2PACz", "浸润"], s: "磷酸基锚定 NiOx，尾端调节表面能与功函数，改善钙钛矿浸润并降低界面复合。厚度约 1–2 nm，追求完整单层覆盖而不是厚度。", go: { view: "stack", layer: 2 } },
    { c: "器件结构", t: "PVK 钙钛矿吸光层", k: ["PVK", "钙钛矿", "吸光层", "带隙", "吸收"], s: "ABX₃ 结构的吸光层，本项目厚 400–800 nm，负责吸收光子产生电子—空穴对。带隙约 1.5–1.6 eV，决定吸收边与可达到的短路电流。", go: { view: "stack", layer: 3 } },
    { c: "器件结构", t: "上界面钝化层", k: ["钝化", "passivation", "界面", "PEAI", "缺陷"], s: "在钙钛矿与 C60 之间引入 1–20 nm 的极薄钝化层，钝化表面缺陷、抑制卤素迁移、改善能级匹配。过厚会变成电子传输势垒。", go: { view: "flow", step: 4 } },
    { c: "器件结构", t: "C60 电子传输层", k: ["C60", "富勒烯", "电子传输", "ETL", "蒸镀"], s: "真空热蒸镀的富勒烯层，厚 20–40 nm，速率 0.2–1 Å/s。无溶剂、不损伤钙钛矿，但 C60 易氧掺杂，蒸镀后应尽快进入 ALD。", go: { view: "stack", layer: 5 } },
    { c: "器件结构", t: "SnOx 阻挡层", k: ["SnOx", "氧化锡", "阻挡层", "ALD", "缓冲层"], s: "原子层沉积的氧化锡薄膜，5–20 nm，抑制离子与金属扩散并保护下层界面。工艺温度需控制在 120 °C 以内，避免损伤 C60 与钙钛矿。", go: { view: "stack", layer: 6 } },
    { c: "器件结构", t: "ITO 背电极", k: ["ITO", "背电极", "透明电极", "方阻", "溅射"], s: "PVD 溅射的透明背电极，100–200 nm，方阻低于 20 Ω/sq。相比金属电极可避免与碘化物反应，需在溅射损伤与接触电阻之间取平衡。", go: { view: "stack", layer: 7 } },
    { c: "器件结构", t: "能级对齐与开路电压损失", k: ["能级", "功函数", "Voc", "开路电压", "损失", "费米能级"], s: "开路电压取决于两侧电极的费米能级差与各界面复合。NiOx 功函数、SAM 偶极、钝化层质量都会影响准费米能级分裂，是 Voc 损失的主要来源。", go: { view: "flow", step: 3 } },

    { c: "制备工艺", t: "超声清洗与 UV-O₃ 活化", k: ["清洗", "超声", "UV-O3", "活化", "表面能"], s: "多槽去离子水、丙酮、乙醇各超声约 15 min，再经 UV-O₃ 处理 15–30 min 提高表面能。清洗后 30 min 内进入溅射，避免表面能回落。", go: { view: "flow", step: 0 } },
    { c: "制备工艺", t: "NiOx 磁控溅射工艺窗口", k: ["磁控溅射", "PVD", "NiOx", "氧分压", "功率", "退火"], s: "以 Ni 或 NiO 为靶，Ar + O₂ 气氛，溅射功率、氧分压与基板温度（室温至 200 °C）共同决定化学计量比；可在 200–300 °C 空气退火改善结晶。", go: { view: "flow", step: 1 } },
    { c: "制备工艺", t: "狭缝涂布工艺窗口", k: ["狭缝涂布", "slot-die", "涂布", "间隙", "流量", "速度"], s: "涂布间隙、流量、涂布速度与基板温度共同决定湿膜厚度与均匀性。大面积放大时干燥动力学比配方更先需要调稳。", go: { view: "flow", step: 2 } },
    { c: "制备工艺", t: "SAM 涂布与冲洗", k: ["SAM", "涂布", "冲洗", "浓度", "单层"], s: "以 0.5–2 mM 溶液狭缝涂布形成单分子层，再冲洗去除物理吸附的多层分子并低温退火。冲洗不足会抬高串联电阻。", go: { view: "flow", step: 2 } },
    { c: "制备工艺", t: "钙钛矿涂布与结晶控制", k: ["涂布", "结晶", "气流", "退火", "干燥", "成核"], s: "狭缝涂布后以气流辅助干燥，再在 100–150 °C 退火。干燥速率、风场均匀性与基板温度决定成核密度与晶粒尺寸。", go: { view: "flow", step: 3 } },
    { c: "制备工艺", t: "真空热蒸发 C60", k: ["蒸镀", "蒸发", "C60", "真空", "速率"], s: "本底真空优于 5×10⁻⁶ Torr，速率 0.2–1 Å/s。速率过快易产生针孔与颗粒，过慢则膜层致密度不足。", go: { view: "flow", step: 5 } },
    { c: "制备工艺", t: "ALD SnOx 低温工艺", k: ["ALD", "原子层沉积", "TDMASn", "低温", "前驱体"], s: "以 TDMASn 与水或 O₃ 交替脉冲，利用自限制表面反应逐层生长，每循环约 0.1–0.2 nm。低温窗口兼顾台阶覆盖与致密性。", go: { view: "flow", step: 6 } },
    { c: "制备工艺", t: "溅射 ITO 与损伤控制", k: ["ITO", "溅射", "损伤", "均匀性", "功率"], s: "室温基板磁控溅射 ITO，功率过高会轰击损伤下层，过低则方阻偏高。需在均匀性、方阻与界面损伤之间优化。", go: { view: "flow", step: 7 } },
    { c: "制备工艺", t: "退火与结晶动力学", k: ["退火", "结晶", "残余溶剂", "相分离", "温度"], s: "退火温度与时间控制残余溶剂去除、晶粒生长与缺陷愈合。温度过低残留溶剂，过高会引起组分挥发与相分离。", go: { view: "flow", step: 3 } },
    { c: "制备工艺", t: "激光划线 P1 / P2 / P3", k: ["激光", "划线", "P1", "P2", "P3", "互连", "死区"], s: "P1 在 NiOx 之前切断 FTO；P2 在 ITO 之前清穿功能层至 FTO 形成互连；P3 在末端切断 ITO 隔离背电极。三道工序顺序不可颠倒。", go: { view: "interconnect", pin: "p2" } },
    { c: "制备工艺", t: "封装与层压", k: ["封装", "层压", "丁基胶", "POE", "EVA", "阻水"], s: "玻璃—玻璃封装配合丁基胶与 POE 或 EVA 阻隔水汽，是钙钛矿长期稳定的关键。封装后按 IEC 61215 做湿热与热循环验证。", go: { view: "flow", step: 9 } },
    { c: "制备工艺", t: "大面积放大难点", k: ["放大", "大面积", "均匀性", "良率", "组件"], s: "从小片到组件，均匀性、干燥速率、死区占比与激光划线良率成为主导因素，组件效率通常低于小面积器件。", go: { view: "interconnect" } },

    { c: "互连组件", t: "子电池串联原理", k: ["串联", "子电池", "互连", "电流", "回路"], s: "P2 把前一个子电池的 ITO 引到下一个子电池的 FTO，形成背接触与前接触的串联。电流沿 ITO → P2 → FTO 传递，组件电压等于各子电池电压之和。", go: { view: "interconnect", pin: "p2" } },
    { c: "互连组件", t: "激光划线深度控制", k: ["P1", "P2", "P3", "深度", "刻蚀", "搭接"], s: "P1 只切 FTO、P2 清穿六层功能膜停在 FTO、P3 只切 ITO。深度不足会残留导电搭接，过深会损伤下层或抬高接触电阻。", go: { view: "interconnect", pin: "p1" } },
    { c: "互连组件", t: "互连区接触电阻", k: ["接触电阻", "互连", "S形", "填孔", "P2"], s: "互连接触电阻过高会在 J–V 曲线上表现为 S 形畸变。需优化 P2 刻蚀残留与 ITO 填孔接触质量，可通过方阻测量或截面 SEM 验证。", go: { view: "interconnect", pin: "p3" } },
    { c: "互连组件", t: "几何填充因子 GFF 优化", k: ["GFF", "几何填充因子", "死区", "子电池", "pitch"], s: "GFF = W_cell/(W_cell+W_dead)×100%。缩短死区、增加子电池宽度可提高 GFF，但子电池过宽会增大 FTO 横向电阻损耗，需要权衡。", go: { view: "interconnect" } },

    { c: "材料化学", t: "ABX₃ 钙钛矿晶体结构", k: ["ABX3", "晶体结构", "八面体", "A位", "B位", "X位"], s: "A 位为 MA⁺、FA⁺、Cs⁺ 等阳离子，B 位为 Pb²⁺ 或 Sn²⁺，X 位为 I⁻、Br⁻、Cl⁻。角共享八面体网络带来高吸收系数与长载流子扩散长度。", go: { view: "stack", layer: 3 } },
    { c: "材料化学", t: "组分调控与带隙工程", k: ["组分", "带隙", "能隙", "FA", "Cs", "MA", "溴", "碘", "溴碘", "相分离", "调节"], s: "A 位 FA / MA / Cs 与 X 位 I / Br / Cl 的比例共同决定带隙。FAPbI₃ 约 1.48 eV，FA₀.₉Cs₀.₁PbI₃ 约 1.51 eV；Br 取代 I 会抬高带隙（约 +0.4–0.5 eV 每单位），同时增加卤素相分离风险。可用组分带隙视图实时估算。", go: { view: "comp" } },
    { c: "材料化学", t: "FAPbI₃ 与 Cs 掺入的相稳定性", k: ["FAPbI3", "FA", "Cs", "铯", "相转变", "δ 相", "黄相", "α 相", "稳定"], s: "纯 FAPbI₃ 的 α 黑相在室温亚稳，易转成非光活性 δ 黄相。掺入约 5–15% Cs 收缩晶格、降低容差因子，抑制 δ 相并稳定 α 相，同时使带隙略微升高（约 1.48 → 1.51 eV）。Cs 过量（>35%）又会诱发 δ 相析出与相分离。", go: { view: "comp" } },
    { c: "材料化学", t: "带隙宽度与优缺点", k: ["带隙", "优缺点", "Voc", "Jsc", "开路电压", "短路电流", "叠层", "SQ"], s: "窄带隙（≤1.55 eV）吸收宽、Jsc 高，适合单结但 Voc 偏低；1.55–1.70 eV 是单结理想区，Voc 与 Jsc 平衡；1.70–1.90 eV 为宽带隙，Voc 高、适合叠层顶电池但 Jsc 下降；超过 1.90 eV 电流受限，仅适用于叠层顶电池、室内光伏或半透明组件。", go: { view: "comp" } },
    { c: "材料化学", t: "添加剂工程", k: ["添加剂", "MACl", "离子液体", "钝化", "结晶"], s: "MACl、PEAI、离子液体等添加剂可调控结晶速率、钝化缺陷、抑制离子迁移，是提升效率与稳定性的常用手段。", go: { view: "flow", step: 3 } },
    { c: "材料化学", t: "溶剂体系与配位中间相", k: ["DMF", "DMSO", "NMP", "溶剂", "配位", "中间相"], s: "DMF、DMSO、NMP 与 Pb²⁺ 形成不同强度的配位中间相，决定结晶路径与薄膜形貌。提高 DMSO 比例通常延缓结晶并改善致密性。", go: { view: "flow", step: 3 } },
    { c: "材料化学", t: "2D/3D 混合维度钙钛矿", k: ["2D", "3D", "低维", "层状", "钝化"], s: "在三维钙钛矿表面或体相引入二维层状相，可钝化缺陷并阻隔水汽与离子迁移，代价是可能牺牲部分载流子传输。", go: { view: "flow", step: 4 } },
    { c: "材料化学", t: "自组装分子与界面偶极", k: ["SAM", "偶极", "功函数", "咔唑", "磷酸"], s: "MeO-2PACz、2PACz 等咔唑类磷酸分子通过界面偶极调节 NiOx 功函数、改善空穴抽取，是反式结构高效器件的关键材料。", go: { view: "flow", step: 2 } },
    { c: "材料化学", t: "湿度与氧气敏感性", k: ["湿度", "水汽", "氧气", "退化", "敏感性"], s: "钙钛矿对水汽、氧气、光照与热都敏感，退化机理包括水解、碘化物迁移与相分解。封装、组分调控与界面钝化是三条主要防线。", go: { view: "quality" } },
    { c: "材料化学", t: "铅管理与锡基替代", k: ["铅", "毒性", "锡", "无铅", "环境"], s: "铅是高效钙钛矿的核心元素，需通过封装、回收与废水处理控制环境风险。全锡钙钛矿带隙更低，但更易氧化，效率与稳定性仍受限。", go: { view: "quality" } },

    { c: "缺陷失效", t: "针孔与缩孔", k: ["针孔", "缩孔", "短路", "并联电阻", "涂布"], s: "针孔多来自涂布液浸润不良、颗粒污染或干燥过快，会造成局部短路并降低并联电阻，在 EL 图像上表现为暗点。", go: { view: "quality" } },
    { c: "缺陷失效", t: "界面复合与电压损失", k: ["界面复合", "非辐射复合", "Voc", "缺陷态"], s: "界面缺陷态引起非辐射复合，降低开路电压与填充因子。SAM 覆盖不全、NiOx 表面污染与钝化不足是常见原因。", go: { view: "quality" } },
    { c: "缺陷失效", t: "离子迁移与 J–V 迟滞", k: ["离子迁移", "迟滞", "hysteresis", "稳定性"], s: "卤素与 A 位阳离子在电场下迁移，引起 J–V 迟滞、扫描效率与稳态效率差异，并加速长期退化。", go: { view: "quality" } },
    { c: "缺陷失效", t: "卤素相分离", k: ["相分离", "卤素", "富碘", "降解"], s: "含 Br 或 I 的混合组分在光照与热应力下可能发生卤素偏析，形成低带隙富碘相，造成开路电压下降与光谱响应变化。", go: { view: "quality" } },
    { c: "缺陷失效", t: "S 形 J–V 曲线", k: ["S形", "S-shape", "填充因子", "界面", "互连"], s: "S 形畸变通常来自界面能级失配或 P2 互连接触电阻偏高，表现为填充因子明显下降，需结合截面与互连检查定位。", go: { view: "interconnect", pin: "p2" } },
    { c: "缺陷失效", t: "死区与几何填充因子", k: ["死区", "GFF", "不发电", "划线"], s: "死区为 P1 到 P3 的宽度，不参与发电。GFF = W_cell/(W_cell+W_dead)×100%，死区越窄、子电池越宽，组件效率越高。", go: { view: "interconnect" } },
    { c: "缺陷失效", t: "串联电阻与并联电阻", k: ["串联电阻", "并联电阻", "Rs", "Rsh", "填充因子"], s: "串联电阻来自 FTO/ITO 方阻、互连接触与传输层电阻，影响填充因子；并联电阻来自漏电通道，如针孔与划线残留。", go: { view: "quality" } },
    { c: "缺陷失效", t: "热斑与旁路保护", k: ["热斑", "遮挡", "旁路二极管", "失配"], s: "子电池失配或遮挡时会在组件内部形成热斑，需要设计旁路二极管与合理的子电池宽度。串联结构对局部失效更敏感。", go: { view: "interconnect" } },
    { c: "缺陷失效", t: "组件衰减模式", k: ["衰减", "退化", "老化", "边缘进湿", "互连腐蚀"], s: "组件衰减可能来自钙钛矿体相与界面、互连腐蚀、封装失效与边缘进湿，定位通常需要 EL、I–V、EQE 与切片分析联合进行。", go: { view: "quality" } },

    { c: "测试标准", t: "I–V 测试与正反扫", k: ["IV", "I-V", "正反扫", "扫描", "测试"], s: "在 AM1.5G、1000 W/m²、25 °C 下采集 I–V 曲线，扫描速率与延迟需固定并记录。正反扫差异反映迟滞，是钙钛矿组件必须报告的数据。", go: { view: "quality" } },
    { c: "测试标准", t: "MPP 追踪与稳态效率", k: ["MPP", "最大功率点", "稳态", "追踪"], s: "在最大功率点持续追踪并记录稳态功率，比扫描效率更能代表真实工作情况。IEC 61215 要求 MPPT 稳定性与重复性验证。", go: { view: "quality" } },
    { c: "测试标准", t: "EQE 外量子效率", k: ["EQE", "量子效率", "光谱响应", "积分电流"], s: "外量子效率给出器件的光谱响应，可积分得到短路电流并与 J–V 结果交叉验证，同时反映吸收边与光电流损失。", go: { view: "quality" } },
    { c: "测试标准", t: "电致发光 EL 与光致发光 PL", k: ["EL", "PL", "发光", "成像", "缺陷"], s: "EL 通过正向偏置成像定位裂纹、死区与互连残留；PL 用于评估复合与膜层均匀性。二者常与 I–V、可见光图像叠加分析。", go: { view: "quality" } },
    { c: "测试标准", t: "湿热测试 DH", k: ["湿热", "85/85", "DH", "MQT13", "可靠性"], s: "85 °C / 85% RH 持续 1000 h，考核封装阻水与界面稳定性，是钙钛矿组件最严苛的考核项之一，按 IEC 61215 MQT 13 执行。", go: { view: "quality" } },
    { c: "测试标准", t: "热循环与湿冻测试", k: ["热循环", "湿冻", "温度循环", "分层"], s: "热循环（-40 至 +85 °C）与湿冻（85% RH 下低温）考核热膨胀失配与封装分层，钙钛矿与玻璃之间的热失配是关键风险点。", go: { view: "quality" } },
    { c: "测试标准", t: "紫外预处理与紫外衰减 UV", k: ["UV", "紫外", "UVID", "紫外衰减", "MQT10", "15 kWh"], s: "IEC 61215-2 MQT 10 规定组件温度 60 ± 5 °C、280–400 nm 总剂量 ≥ 15 kWh/m²，其中 280–320 nm 波段 ≥ 5 kWh/m²，用于考核封装与钙钛矿界面的光致降解；UV 叠加偏压与温度的 UVID 耦合更接近实际工况。", go: { view: "quality" } },
    { c: "测试标准", t: "光浸润与 ISOS 协议", k: ["光浸润", "ISOS", "稳定", "老化协议"], s: "钙钛矿器件初期常有光浸润效应，效率随光照先升后稳。ISOS 协议规定了暗存储、室外、实验室光热等稳定性测试条件，便于横向比较。", go: { view: "quality" } },
    { c: "测试标准", t: "IEC 61215 与 IEC 61730", k: ["IEC", "61215", "61730", "认证", "标准"], s: "IEC 61215 规定组件设计与定型性能要求，IEC 61730 规定安全要求。钙钛矿组件需完成设计定型与安全系列测试才能进入市场。", go: { view: "quality" } },
    { c: "测试标准", t: "机械载荷与冰雹测试", k: ["机械载荷", "冰雹", "雪压", "风压"], s: "机械载荷模拟雪压与风压，冰雹测试以规定直径冰球高速撞击，用于验证玻璃与封装结构的机械可靠性。", go: { view: "quality" } },
    { c: "测试标准", t: "效率认证与效率表", k: ["认证", "效率表", "NREL", "第三方"], s: "稳态效率经第三方机构认证后录入效率表。钙钛矿单结与叠层的最佳结果均以认证值为基准，未认证数据通常高于认证值。", go: { view: "quality" } },

    { c: "产业前沿", t: "钙钛矿/硅叠层电池", k: ["叠层", "tandem", "硅", "宽带隙"], s: "以硅电池作底电池、宽带隙钙钛矿作顶电池，理论效率可超过 40%。顶电池稳定性与绒面硅上的保形成膜是核心挑战。", go: { view: "stack" } },
    { c: "产业前沿", t: "柔性与轻量组件", k: ["柔性", "轻量", "聚合物", "弯曲"], s: "柔性钙钛矿采用聚合物基底与低温工艺，适合便携与光伏建筑一体化，但低温封装与弯曲疲劳是主要瓶颈。", go: { view: "stack" } },
    { c: "产业前沿", t: "大面积组件与产业化", k: ["产业化", "量产", "中试", "良率", "平方米"], s: "平方米级组件已在多条中试线运行，产业化瓶颈包括良率、湿热可靠性、铅管理、认证周期与设备投资。", go: { view: "interconnect" } },
    { c: "产业前沿", t: "铅泄漏控制与回收", k: ["回收", "铅泄漏", "环保", "闭环"], s: "通过封装阻隔、边缘密封、废水与废气处理控制铅释放，废旧组件可通过湿法或膜分离回收铅与透明电极。", go: { view: "quality" } },
    { c: "产业前沿", t: "理论效率极限", k: ["极限", "理论效率", "SQ", "肖克利"], s: "单结钙钛矿的肖克利—奎伊瑟极限约 33%，双结叠层可超过 40%。实际效率受非辐射复合、串并联电阻与光学损失限制。", go: { view: "stack" } }
  ];

  var SEARCH_ENGINES = [
    { n: "百度", d: "中文综合", u: "https://www.baidu.com/s?wd=" },
    { n: "必应", d: "中文 / 国际", u: "https://www.bing.com/search?q=" },
    { n: "Google", d: "国际综合", u: "https://www.google.com/search?q=" },
    { n: "Google 学术", d: "论文与引用", u: "https://scholar.google.com/scholar?q=" },
    { n: "百度学术", d: "中文学术", u: "https://xueshu.baidu.com/s?wd=" },
    { n: "维基百科", d: "百科词条", u: "https://zh.wikipedia.org/wiki/Special:Search?search=" }
  ];

  var sk = { open: false, q: "", cat: "全部", sel: 0, list: [], back: null };

  function kbEsc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function kbMatch(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return KB.slice();
    var hits = [];
    KB.forEach(function (e) {
      var hay = (e.t + " " + e.c + " " + e.k.join(" ") + " " + e.s).toLowerCase();
      for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) return;
      var score = 0;
      terms.forEach(function (t) {
        if (e.t.toLowerCase().indexOf(t) > -1) score += 8;
        if (e.c.toLowerCase().indexOf(t) > -1) score += 3;
        e.k.forEach(function (k) { if (k.toLowerCase().indexOf(t) > -1) score += 5; });
        if (e.s.toLowerCase().indexOf(t) > -1) score += 1;
      });
      hits.push({ e: e, s: score });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    return hits.map(function (h) { return h.e; });
  }

  function kbRender() {
    var q = sk.q.trim();
    var list = kbMatch(q).filter(function (e) { return sk.cat === "全部" || e.c === sk.cat; });
    sk.list = list;
    if (sk.sel >= list.length) sk.sel = 0;
    if (sk.sel < 0) sk.sel = 0;

    var chips = $("#searchCats");
    if (chips) {
      chips.innerHTML = ["全部"].concat(KB_CATS).map(function (c) {
        return '<button class="search-chip' + (sk.cat === c ? " is-active" : "") + '" type="button" data-cat="' + c + '">' + c + "</button>";
      }).join("");
    }

    var body = $("#searchBody");
    if (!body) return;
    var html = "";
    if (!list.length) {
      html += '<div class="search-empty">知识库中没有直接匹配「' + kbEsc(q) + '」。可直接用下方搜索引擎继续查找。</div>';
    } else {
      html += '<div class="search-group"><span>站内知识</span><b>' + list.length + " 条</b></div>";
      html += '<div class="search-list">' + list.map(function (e, i) {
        return '<button class="search-item' + (i === sk.sel ? " is-sel" : "") + '" type="button" data-i="' + i + '">' +
          '<span class="search-item-head"><em>' + kbEsc(e.c) + "</em>" + kbEsc(e.t) + "</span>" +
          '<span class="search-item-sub">' + kbEsc(e.s) + "</span>" +
          '<span class="search-item-go">' + (e.go ? "站内跳转" : "知识条目") + "</span>" +
        "</button>";
      }).join("") + "</div>";
    }

    var term = q || "钙钛矿太阳能电池";
    body.innerHTML = html;

    var web = $("#searchEngines");
    if (web) {
      web.innerHTML = SEARCH_ENGINES.map(function (g) {
        return '<a class="search-engine" title="用 ' + g.n + " 搜索「" + kbEsc(term) + '」" href="' + g.u + encodeURIComponent(term) +
          '" target="_blank" rel="noopener noreferrer"><b>' + g.n + "</b><span>" + g.d + "</span></a>";
      }).join("");
    }
    var wc = $("#searchWebCount");
    if (wc) wc.textContent = "当前词： " + term;
  }

  function kbJump(e) {
    kbClose();
    var g = e && e.go;
    if (!g) return;
    if (g.view === "flow") {
      setView("flow");
      goStep(g.step);
    } else if (g.view === "stack") {
      setView("stack");
      if (typeof g.layer === "number") { stackIndex = g.layer; renderStack(); }
    } else if (g.view === "interconnect") {
      setView("interconnect");
      if (g.pin) {
        pinKey = g.pin;
        $$(".seg[data-pin]").forEach(function (x) { x.classList.toggle("is-active", x.dataset.pin === g.pin); });
        renderPin();
      }
    } else {
      setView(g.view);
    }
    $$(".stage, .stack-main, .ic-main, .q-main, .comp-main, .rail, .panel").forEach(function (el) { el.scrollTop = 0; });
    if (window.scrollTo) window.scrollTo(0, 0);
  }

  function kbOpen() {
    if (sk.open) return;
    var modal = $("#searchModal");
    if (!modal) return;
    sk.open = true;
    sk.back = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("search-open");
    kbRender();
    var inp = $("#searchInput");
    if (inp) {
      inp.value = sk.q;
      setTimeout(function () { inp.focus(); inp.select(); }, 20);
    }
  }

  function kbClose() {
    if (!sk.open) return;
    var modal = $("#searchModal");
    sk.open = false;
    if (modal) modal.hidden = true;
    document.body.classList.remove("search-open");
    if (sk.back && sk.back.focus) sk.back.focus();
  }

  function kbFollow() {
    var body = $("#searchBody");
    var el = body && body.querySelector(".search-item.is-sel");
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }

  function kbBuild() {
    var topbar = $(".topbar");
    if (!topbar) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "search-trigger";
    btn.id = "searchTrigger";
    btn.setAttribute("aria-label", "搜索钙钛矿知识");
    btn.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M10.4 10.4 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
      '<span class="search-trigger-txt">搜索钙钛矿知识</span><kbd>/</kbd>';
    var meta = $(".topbar-meta");
    if (meta) topbar.insertBefore(btn, meta); else topbar.appendChild(btn);

    var modal = document.createElement("div");
    modal.className = "search-modal";
    modal.id = "searchModal";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="search-backdrop" data-close="1"></div>' +
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="钙钛矿知识搜索">' +
        '<div class="search-head">' +
          '<svg class="search-head-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
          '<path d="M10.4 10.4 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
          '<input id="searchInput" type="text" autocomplete="off" spellcheck="false" ' +
            'placeholder="搜索钙钛矿知识，或输入关键词做网页搜索" aria-label="搜索钙钛矿知识">' +
          '<button class="search-close" id="searchClose" type="button" aria-label="关闭搜索">Esc</button>' +
        "</div>" +
        '<div class="search-cats" id="searchCats"></div>' +
        '<div class="search-body" id="searchBody"></div>' +
        '<div class="search-web">' +
          '<div class="search-group"><span>网页搜索</span><b id="searchWebCount"></b></div>' +
          '<div class="search-engines" id="searchEngines"></div>' +
        "</div>" +
        '<div class="search-foot">' +
          "<span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>" +
          "<span><kbd>Enter</kbd> 打开</span>" +
          "<span><kbd>Esc</kbd> 关闭</span>" +
          '<span class="search-foot-note">网页搜索在新标签页打开</span>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    btn.addEventListener("click", kbOpen);
    modal.addEventListener("click", function (e) {
      if (e.target.closest('[data-close="1"]')) { kbClose(); return; }
      var chip = e.target.closest(".search-chip");
      if (chip) { sk.cat = chip.dataset.cat; sk.sel = 0; kbRender(); return; }
      var item = e.target.closest(".search-item");
      if (item) { kbJump(sk.list[+item.dataset.i]); return; }
      var close = e.target.closest("#searchClose");
      if (close) kbClose();
    });
    var inp = $("#searchInput");
    if (inp) inp.addEventListener("input", function () {
      sk.q = inp.value;
      sk.sel = 0;
      kbRender();
      var body = $("#searchBody");
      if (body) body.scrollTop = 0;
    });
  }

  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || e.target.isContentEditable;
    if (sk.open) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kbClose(); return; }
      var n = sk.list.length;
      if (e.key === "ArrowDown") {
        e.preventDefault(); e.stopPropagation();
        sk.sel = n ? (sk.sel + 1) % n : 0; kbRender(); kbFollow(); return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault(); e.stopPropagation();
        sk.sel = n ? (sk.sel - 1 + n) % n : 0; kbRender(); kbFollow(); return;
      }
      if (e.key === "Enter") {
        e.preventDefault(); e.stopPropagation();
        if (n && !e.metaKey && !e.ctrlKey) kbJump(sk.list[sk.sel]);
        else window.open("https://www.baidu.com/s?wd=" + encodeURIComponent(sk.q.trim() || "钙钛矿太阳能电池"), "_blank", "noopener");
        return;
      }
      return;
    }
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); kbOpen(); return; }
    if (e.key === "/" && !typing) { e.preventDefault(); kbOpen(); }
  }, true);

  kbBuild();
})();
