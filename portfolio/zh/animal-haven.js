
(() => {
  const PAW = '<svg><use href="#paw"></use></svg>';
  const html = {
    'Mend & Nurture Animal Haven · Yuanhao Wang': '愈养·流浪动物之家 · Yuanhao Wang',
    [`${PAW}Mend <i>&amp;</i> Nurture`]: `${PAW}愈养`,
    Background: '背景',
    Site: '场地',
    Research: '研究',
    Plan: '平面',
    '3D Model': '三维模型',
    Waterfront: '滨水',
    Experience: '体验',
    'Animal Welfare Building · Spring 2025': '动物福利建筑 · 2025 年春',
    'Mend <span class="amp">&amp;</span> Nurture<small>Animal Haven</small>': '愈养<small>流浪动物之家</small>',
    'A stray animal shelter designed around <em>healing</em> — mental rehabilitation, physical treatment and human interaction — so that animals recover, and leave for permanent, loving homes.':
      '一座以<em>疗愈</em>为核心的流浪动物收容所：通过心理康复、身体治疗和与人的互动，让动物恢复健康，最终被领养，去往长久而温暖的家。',
    'SIP District, Suzhou': '苏州工业园区',
    '10,000 m²': '10,000 m²',
    [`${PAW}Come and meet them in 3D`]: `${PAW}去三维模型里看看它们`,
    'the roofs wind like a path through the trees': '屋顶像一条小路，在树林间蜿蜒',
    'The problem': '问题',
    'Existing animal shelters face excessive space constraints, compromising the physical and mental health of animals. These stressors create a prolonged recovery cycle, extending the animals’ stay and reducing their adoption chances.':
      '现有的动物收容所空间过于局促，动物的身心健康都受到影响。这些压力让康复周期变长，动物滞留的时间越来越久，被领养的机会也随之减少。',
    'Shelters should aim for a <strong>non-cyclic model</strong> — nurturing animals to prepare them for permanent homes. By studying strays’ habits and needs, this project leverages interactions with nature and humans to heal them.':
      '收容所应当走向一种<strong>不再循环往复的模式</strong>：把动物照料好，为它们去往长久的家做好准备。本项目研究了流浪动物的习性和需求，借助与自然、与人的互动来疗愈它们。',
    'The response': '回应',
    'Set on a vast lawn with ample natural resources, the shelter gives stray dogs — its primary inhabitants — outdoor space for play, swimming and training, helping them overcome the trauma of homelessness. An on-site animal hospital offers isolation and treatment, and a fully transparent adoption center lets animals move on after recovery.':
      '收容所坐落在一片自然条件优越的大草坪上。这里的主要住户是流浪狗，它们有户外空间可以玩耍、游泳和训练，慢慢走出流浪留下的创伤。园内的动物医院负责隔离和治疗，完全通透的领养中心让康复后的动物找到新家。',
    'Pet-focused facilities for residents — an animal hospital, grooming and a pet-themed café — draw animal lovers in, encourage close human-animal contact, and generate operational income.':
      '面向周边居民的宠物设施（动物医院、宠物美容、宠物主题咖啡厅）吸引爱宠人士前来，促进人与动物的亲近接触，也为收容所带来运营收入。',
    'From the city to the lawn between Jinji Lake and Dushu Lake — the model sits at its real location and true size on satellite imagery.':
      '从城市一直拉近到金鸡湖与独墅湖之间的草坪：模型按真实位置和真实尺寸放在卫星图上。',
    Suzhou: '苏州',
    '3D': '三维',
    '31.2956° N · 120.6907° E': '北纬 31.2956° · 东经 120.6907°',
    'site location, SIP District, Suzhou': '场地位置：苏州工业园区',
    'Between two lakes': '两湖之间',
    'The site lies between Dushu Lake and Jinji Lake in Suzhou Industrial Park — one of the most densely populated areas of the city, surrounded by communities, commercial centers and scenic spots.':
      '场地位于苏州工业园区独墅湖和金鸡湖之间，是全市人口最密集的地区之一，周围有社区、商业中心和景点。',
    'The lakeside walkway is the main viewing spot of the area, and many residents already come here to camp, barbecue and walk their dogs.':
      '湖边步道是这一带主要的观景处，很多居民本来就会来这里露营、烧烤和遛狗。',
    'Originally the lawn only had a narrow, vehicle-impassable path. A new driveway connecting to the main road was added, enabling direct delivery of supplies to the shelter and easing access for campers behind the building.':
      '草坪上原本只有一条车辆无法通行的窄路。设计新增了一条连接主路的车道，物资可以直接运到收容所，建筑后面来露营的人进出也更方便。',
    'Dogs as a social catalyst': '狗，是人与人之间的纽带',
    'Stray dogs suffer from illness, hunger, loneliness and fear; many people suffer from stress, monotony and isolation. Mapping both perspectives shows how the needs meet: dogs need treatment, food, shelter and care — people need to go out more, distract their attention and find companionship.':
      '流浪狗面对的是疾病、饥饿、孤独和恐惧；很多人面对的则是压力、单调和孤立。把两边的处境放在一起看，就能发现彼此的需求正好相合：狗需要治疗、食物、住处和照顾，人需要多出门走走、转移注意力，也需要陪伴。',
    'Therapy for both': '人与动物，同时疗愈',
    'The program is organised as therapy for people and animals alike: human therapy through adoption, physical therapy through outdoor activity space, psychological therapy through a pleasant living environment and treatment, and rehabilitation through socialisation training.':
      '功能按照人与动物共同疗愈的思路来组织：通过领养疗愈人，通过户外活动空间进行身体治疗，通过舒适的居住环境和医疗进行心理治疗，再通过社会化训练帮助康复。',
    'a stray dog’s needs, and a human’s': '一只流浪狗的需求，和一个人的需求',
    'how dogs and cats perceive the world': '狗和猫怎样感知世界',
    'therapy, for people and animals': '给人和动物的疗愈',
    'Animal behaviour': '动物行为',
    'breeds, gaits, movement and play — and the adoption system': '品种、步态、运动和玩耍，以及领养体系',
    'Designing from their habits': '从动物的习性出发设计',
    'Dog breeds, sizes and gaits — from walk to gallop — and the ways cats walk, jump, climb, hide and play were studied to size spaces and design activity setups.':
      '设计研究了狗的品种、体型和步态（从慢走到奔跑），以及猫走、跳、攀爬、躲藏和玩耍的方式，据此确定空间尺寸，设计活动设施。',
    'Every animal goes through a character analysis: stressed or ill animals are taken into isolation and therapy; others move on to climbing spaces, play areas and social training. The adoption system then matches them with people, while derivative services — café, hospital, market and grooming — sustain the shelter.':
      '每只动物都会先做性格评估：有应激反应或生病的进入隔离和治疗；其余的进入攀爬空间、游戏区和社会化训练。之后由领养体系为它们匹配主人；咖啡厅、医院、集市和美容等衍生服务则维持收容所的运营。',
    'how staff, cats, visitors and dogs use the building': '工作人员、猫、访客和狗怎样使用这栋建筑',
    'ground floor plan': '首层平面图',
    'A winding sequence': '蜿蜒的序列',
    'The winding kennels boost visitors’ exploration interest, reduce dogs’ eye contact, minimise conflicts and improve their shelter life. Elevated catteries prevent cat–dog conflicts and give cats dedicated indoor activity and climbing spaces.':
      '蜿蜒排布的犬舍让访客更有探索的兴致，也减少了狗与狗之间的对视，从而减少冲突，改善它们在收容所里的生活。猫舍抬高设置，避免猫狗冲突，也给猫留出专属的室内活动和攀爬空间。',
    [`${PAW}See the plan in 3D`]: `${PAW}在三维模型里看平面`,
    'Switch between <em>Model</em>, <em>Realistic</em> and <em>Diagram</em> styles, explode the layers, and read the program and stories on the building.':
      '可以在<em>白模</em>、<em>写实</em>、<em>图解</em>三种风格之间切换，把各层展开，并在建筑上阅读功能说明和场景故事。',
    [`${PAW}Come and meet them`]: `${PAW}去看看它们`,
    'drag to walk around · scroll to come closer · about 25 MB': '拖动环绕 · 滚轮拉近 · 约 25 MB',
    'Waterfront &amp; sections': '滨水与剖面',
    'the corridor bridge over the water — dogs splash below, visitors watch from above': '水上的廊桥：狗在下面戏水，访客在上面观看',
    'At the eastern end of the kennel zone, a waterfront corridor bridge runs along the riverbank. During their scheduled outdoor periods dogs can splash and play in the water beneath it, while visitors walk straight from the entrance to watch them and enjoy the view across the water.':
      '犬舍区东端有一座沿河岸延伸的滨水廊桥。到了规定的户外时间，狗可以在桥下的水里戏水玩耍；访客从入口直接走过来，就能看它们玩，也能欣赏对岸的水景。',
    'The two long sections run through the kennels and courtyards. Levels range from −3.0 m at the waterfront to ±0.0 at ground and up to +10.0 m at the highest point of the roof.':
      '两条长剖面穿过犬舍和庭院。标高从滨水处的 −3.0 m、地面的 ±0.0，一直到屋顶最高处的 +10.0 m。',
    'section 1 and section 2': '剖面 1 与剖面 2',
    'living with animals — walking by the water, the adoption office, the pet café, training and outdoor cat areas': '与动物共处：水边散步、领养办公室、宠物咖啡厅、训练和户外猫区',
    'Structure &amp; atmosphere': '结构与氛围',
    'roof, structure, monsoon window, ground floor': '屋顶、结构、季风窗、首层',
    'Roof, structure, window': '屋顶、结构、窗',
    'A simple steel structure supports the roof, whose shape follows the layout of the dog kennels below.': '屋顶由简洁的钢结构支撑，形状跟随下方犬舍的布局。',
    'For the monsoon’s heavy rain and strong winds, the windows are designed for good sealing; the kennels have adjustable vents to prevent stuffiness and dampness while keeping rainwater out.':
      '为了应对季风带来的暴雨和大风，窗户的密封性做得很好；犬舍设有可调节的通风口，既防闷防潮，又能挡住雨水。',
    'the entrance plaza': '入口广场',
    'out on the lawn': '在草坪上',
    'glass kennels along the path': '小路边的玻璃犬舍',
    'from shelter, to a home': '从收容所，到一个家',
    '<strong>Mend &amp; Nurture Animal Haven</strong> · Yuanhao Wang · Xi’an Jiaotong-Liverpool University · Spring 2025': '<strong>愈养·流浪动物之家</strong> · Yuanhao Wang · 西交利物浦大学 · 2025 年春',
    '3D Model · Mend & Nurture Animal Haven': '三维模型 · 愈养·流浪动物之家',
    ROOF: '屋顶',
    STRUCTURE: '结构',
    'A simple steel structure is used to support the roof, whose shape is based on the layout of the dog kennels.': '屋顶由简洁的钢结构支撑，形状依据犬舍的布局而来。',
    'MONSOON WINDOW': '季风窗',
    'For monsoon’s heavy rain and strong winds, such windows ensure good sealing. The dog kennel has adjustable vents for ventilation and keeps rainwater out on rainy days.':
      '这种窗能应对季风带来的暴雨和大风，密封性好。犬舍设有可调节的通风口，平时通风，下雨时挡住雨水。',
    'GROUND FLOOR': '首层',
    'Nestled on an open lawn with abundant natural conditions, the building aligns with animals’ habits, helping stressed stray animals regain survival abilities and social skills.':
      '建筑坐落在自然条件优越的开阔草坪上，顺应动物的习性，帮助受过惊吓的流浪动物重新获得生存能力和社交能力。',
    'The winding kennels boost visitors’ exploration interest, reduce dogs’ eye contact, minimize conflicts, and improve their shelter life.':
      '蜿蜒的犬舍让访客更有探索的兴致，也减少了狗与狗的对视和冲突，改善它们在收容所里的生活。',
    'Elevated catteries prevent cat-dog conflicts. Cats get dedicated indoor activity and climbing spaces, fitting their nature.':
      '抬高的猫舍避免了猫狗冲突，猫也有了符合天性的专属室内活动和攀爬空间。',
    'Walk the waterfront trail for views and sunshine, and visit the kennel-adjacent dog play area to interact with dogs.':
      '沿着滨水步道散步，看风景、晒太阳；也可以到犬舍旁的狗狗游乐区和狗互动。',
    'Pet-friendly facilities and a pet-themed café boost foot traffic and raise animal care awareness.':
      '宠物友好设施和宠物主题咖啡厅带来人气，也让更多人关注动物保护。',
    'There is an adoption office inside the shelter. Visitors can select a trained cat or dog they like to be their companion.':
      '收容所里设有领养办公室，访客可以挑一只喜欢的、已经训练好的猫或狗，带回家作伴。',
    'Specialized training setups improve dogs’ fitness and deepen their connection to people.':
      '专门的训练设施帮助狗增强体能，也让它们与人更亲近。',
    'Ground floor plan': '首层平面图',
    '← Project story': '← 项目故事',
    'Mend <i>&amp;</i> Nurture Animal Haven': '愈养·流浪动物之家',
    'an animal welfare building by the lake · Suzhou · 10,000 m² · Spring 2025': '湖边的动物福利建筑 · 苏州 · 10,000 m² · 2025 年春',
    Overview: '全景',
    Building: '建筑',
    Kennels: '犬舍',
    'Eye level': '人视',
    '31.2956° N<br>120.6907° E': '北纬 31.2956°<br>东经 120.6907°',
    Notes: '注释',
    Program: '功能',
    Stories: '故事',
    Off: '关闭',
    Structure: '结构',
    Walls: '墙体',
    'Facade &amp; glazing': '立面与玻璃',
    Roof: '屋顶',
    'Ground slab': '地面楼板',
    Stairs: '楼梯',
    'Waterfront railing': '滨水栏杆',
    'Site (500 × 500 m)': '场地（500 × 500 m）',
    'Mend &amp; Nurture Animal Haven': '愈养·流浪动物之家',
  };
  const ROOMS = [
    ['Staff Office', '员工办公室'], ['Training Dog Kennel', '训练犬舍'], ['Training Space', '训练场地'], ['Disinfection', '消毒间'],
    ['Resting Room', '休息室'], ['Animal Adoption Center', '动物领养中心'], ['Integrated Service Area', '综合服务区'], ['Exhibition', '展览'],
    ['Volunteer Center', '志愿者中心'], ['Animal Pampering Salon', '宠物美容沙龙'], ['Animal Photography Studio', '宠物摄影工作室'],
    ['Pet-welcome Restaurant', '宠物友好餐厅'], ['Pet Genetic and Wellness Center', '宠物基因与健康中心'], ['Pet-themed Workshop', '宠物主题工坊'],
    ['Pet Boutique', '宠物精品店'], ['Animal Hospital', '动物医院'], ['Cattery', '猫舍'], ['Resting Room', '休息室'],
    ['Animal Hospital for Humane Centre', '收容所动物医院'], ['Dog Activity Space', '狗狗活动场'], ['Kennel', '犬舍'],
    ['Food Transportation', '食物运送'], ['Water-front Platform', '滨水平台'],
  ];
  const attr = {
    Sections: '章节',
    'Map views': '地图视图',
    'Ground floor plan legend': '首层平面图例',
    'See the site on a map': '在地图上看场地',
    'Aerial view of the winding white roofs among trees beside the lake': '鸟瞰：湖边树林间蜿蜒的白色屋顶',
    'Site location map between Jinji Lake and Dushu Lake': '金鸡湖与独墅湖之间的场地位置图',
    "Stray dog's perspective and human's perspective needs diagram": '流浪狗视角与人的视角的需求分析图',
    'Senses of dogs and cats': '狗和猫的感官',
    'Therapy diagram': '疗愈分析图',
    'Study of dog and cat movement, playing and the adoption system': '狗和猫的运动、玩耍以及领养体系研究',
    'Circulation diagrams for staff, cats, tourists and residents, and dogs': '工作人员、猫、游客与居民、狗的流线分析图',
    'Ground floor plan with 23 numbered spaces': '首层平面图，标有 23 个功能空间',
    'Waterfront corridor bridge at the end of the kennel zone': '犬舍区尽头的滨水廊桥',
    'Section 1 and Section 2': '剖面 1 与剖面 2',
    'Axonometric of the whole site with visitor stories': '全场地轴测图与访客故事',
    'Exploded axonometric: roof, structure, monsoon window, ground floor': '爆炸轴测图：屋顶、结构、季风窗、首层',
    'Entrance plaza under the circular roofs': '圆形屋顶下的入口广场',
    'Lawn and dog activity space': '草坪与狗狗活动场',
    'Glass kennels along the path': '小路边的玻璃犬舍',
  };
  ROOMS.forEach(([en, zh], i) => { html[en] = zh; attr[en] = zh; html[`<span>${i + 1}</span>${en}`] = `<span>${i + 1}</span>${zh}`; });
  (window.I18N_ZH_LIST = window.I18N_ZH_LIST || []).push({ html, attr });
})();
(window.I18N_ZH_LIST = window.I18N_ZH_LIST || []).push({ html: {
  "A 10,000 m² shelter on the lakeside lawn between Jinji Lake and Dushu Lake in Suzhou. Instead of keeping strays in crowded cages, it treats them, rebuilds their trust and prepares them for permanent, loving homes.": "项目位于苏州金鸡湖与独墅湖之间的湖畔草坪，建筑面积 10,000 m²。它不再把流浪动物关进拥挤的笼舍，而是为它们治疗、重建信任，帮它们准备好走进长久而温暖的家。",
  "Winding kennels for stray dogs, and raised catteries for cats": "供流浪狗居住的蜿蜒犬舍，以及架高的猫舍",
  "An animal hospital with isolation and treatment": "设有隔离区和诊疗区的动物医院",
  "Adoption centre, volunteer centre, training spaces and staff offices": "领养中心、志愿者中心、训练空间和员工办公室",
  "Services for residents — pet café, grooming salon, photo studio, boutique and workshop": "面向居民的服务：宠物餐厅、美容沙龙、摄影工作室、精品店和手作工坊",
  "A waterfront corridor bridge and outdoor play lawns": "滨水廊桥和户外活动草坪",
  "A new driveway from the main road for supplies and campers": "从主路新接入的车道，方便物资运送和露营者进出",
  "Healing as the brief": "以疗愈为设计任务",
  "Physical treatment, psychological care, social training and adoption are planned as one route to recovery.": "身体治疗、心理照护、社会化训练和领养被安排成一条完整的康复路径。",
  "Winding kennels": "蜿蜒的犬舍",
  "The curving layout cuts eye contact between dogs, reduces conflict and draws visitors on; the roofs follow it.": "弯曲的布局减少了狗之间的对视和冲突，也吸引访客一路探索；屋顶随之起伏。",
  "Cats above dogs": "猫在高处，狗在地面",
  "Elevated catteries keep cats and dogs apart and give cats their own space to climb and hide.": "架高的猫舍把猫和狗分开，也给猫留出攀爬和躲藏的空间。",
  "Water and lawn as therapy": "以水和草地疗愈",
  "Dogs swim and play beneath the corridor bridge while visitors watch from above.": "狗在廊桥下游泳嬉戏，访客在桥上观看。",
  "A shelter that pays its way": "能自我维持的救助站",
  "Pet services bring animal lovers in, create contact with the animals and fund the shelter’s running costs.": "宠物服务吸引爱动物的人前来，增加人与动物的接触，收入也用于救助站的日常运营。"
} });
