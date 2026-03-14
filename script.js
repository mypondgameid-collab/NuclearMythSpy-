let lang="th"

const text={
th:{
title:"☢ Nuclear Myth Spy",
start:"เริ่มเกม",
help:"วิธีเล่น",
reveal:"เปิดโรล",
player:"ผู้เล่น",
hint:"Hint",
voteMyth:"Myth นี้จริงหรือไม่",
alive:"ผู้เล่นที่ยังอยู่",
panic:"ระดับ Panic",
spyWin:"Spy ชนะ",
expertWin:"Experts ชนะ",
panicLose:"Panic เต็ม Spy ชนะ",
helpText:`Experts ใช้ Hint เพื่อหาความจริง

Spy ต้องทำให้ทุกคนเข้าใจผิด

โหวต Spy ทีละคน

ถ้าเหลือ 1 Expert กับ Spy → Spy ชนะ

หากโหวตเลือกจริงเท็จผิดค่าความตื่นตระหนกจะเพิ่มขึ้น 1 เมื่อครบ 3 สปายชนะทันที`
},
en:{
title:"☢ Nuclear Myth Spy",
start:"Start Game",
help:"How to play",
reveal:"Reveal Role",
player:"Player",
hint:"Hint",
voteMyth:"Is the Myth true?",
alive:"Alive Players",
panic:"Panic Level",
spyWin:"Spy Wins",
expertWin:"Experts Win",
panicLose:"Panic reached maximum. Spy wins.",
helpText:`Experts use hints to find truth

Spy tries to mislead everyone

Players vote spy one by one

If only 1 Expert remains with Spy → Spy wins

If the truth vote is wrong, panic increases by 1. At 3 panic, the spy wins immediately.`
}
}

function applyLang(){
document.getElementById("title").innerText=text[lang].title
document.getElementById("startBtn").innerText=text[lang].start
document.getElementById("helpBtn").innerText=text[lang].help
document.getElementById("revealBtn").innerText=text[lang].reveal
document.getElementById("voteTitle").innerText=text[lang].voteMyth
document.getElementById("aliveTitle").innerText=text[lang].alive
document.getElementById("panicTitle").innerText=text[lang].panic
document.getElementById("helpText").innerText=text[lang].helpText
}

function toggleLang(){
lang=lang==="th"?"en":"th"
applyLang()
}

function hideAll(){
document.querySelectorAll("body > div").forEach(d=>d.classList.add("hidden"))
}

function goHome(){
hideAll()
document.getElementById("home").classList.remove("hidden")
}

function showHelp(){
hideAll()
document.getElementById("help").classList.remove("hidden")
}

function startSetup(){
hideAll()
document.getElementById("setup").classList.remove("hidden")
}

/* GAME STATE */

let players=[]
let alive=[]
let spy
let playerTurn=0
let mythVotes=[]
let voteTurn=0
let spyVotes={}
let spyTurn=0
let eliminatedPlayer=null
let panic=0
const PANIC_LIMIT=3

/* MYTH DATA */

const myths=[

{
th:"กล้วยมีรังสี",
en:"Bananas are radioactive",
truth:true,
explain_th:"กล้วยมีโพแทสเซียม-40 ซึ่งเป็นไอโซโทปกัมมันตรังสีตามธรรมชาติ",
explain_en:"Bananas contain Potassium-40, a naturally radioactive isotope",
facts:[
{th:"กล้วยมีโพแทสเซียมสูง",en:"Bananas contain potassium"},
{th:"โพแทสเซียม-40 เป็นไอโซโทปกัมมันตรังสี",en:"Potassium-40 is radioactive"},
{th:"K-40 พบในอาหารหลายชนิด",en:"K-40 exists in many foods"},
{th:"ร่างกายมนุษย์มีโพแทสเซียม",en:"Humans contain potassium"},
{th:"มีหน่วย Banana Equivalent Dose",en:"There is a unit called Banana Equivalent Dose"},
{th:"รังสีจากกล้วยต่ำมาก",en:"Radiation from bananas is very low"},
{th:"K-40 เกิดตามธรรมชาติ",en:"K-40 occurs naturally"},
{th:"กล้วยไม่เป็นอันตรายจากรังสี",en:"Bananas are safe to eat"},
{th:"กัมมันตรังสีธรรมชาติพบทั่วไป",en:"Natural radioactivity is everywhere"},
{th:"โพแทสเซียมจำเป็นต่อร่างกาย",en:"Potassium is essential"}
]
},

{
th:"ไมโครเวฟทำให้อาหารเป็นกัมมันตรังสี",
en:"Microwaves make food radioactive",
truth:false,
explain_th:"ไมโครเวฟเป็นรังสีไม่ก่อไอออไนซ์ จึงไม่ทำให้อาหารเป็นกัมมันตรังสี",
explain_en:"Microwaves are non-ionizing radiation and cannot make food radioactive",
facts:[
{th:"ไมโครเวฟเป็นคลื่นแม่เหล็กไฟฟ้า",en:"Microwaves are electromagnetic waves"},
{th:"ทำให้น้ำในอาหารสั่น",en:"They vibrate water molecules"},
{th:"เป็นรังสีไม่ก่อไอออไนซ์",en:"They are non-ionizing"},
{th:"ไม่เปลี่ยนนิวเคลียสอะตอม",en:"They cannot change atomic nuclei"},
{th:"ใช้ความถี่ประมาณ 2.45 GHz",en:"They use about 2.45 GHz"},
{th:"เกิดความร้อนจากการสั่น",en:"Heat comes from molecular motion"},
{th:"ไม่ทำให้อะตอมกัมมันตรังสี",en:"They cannot create radioactivity"},
{th:"เตาไมโครเวฟมีการป้องกันรังสี",en:"Microwave ovens are shielded"},
{th:"คลื่นชนิดเดียวกับ Wi-Fi",en:"Similar frequency to Wi-Fi"},
{th:"อาหารไม่เก็บรังสีไว้",en:"Food does not store radiation"}
]
},

{
th:"เอกซเรย์ทำให้คนกลายเป็นกัมมันตรังสี",
en:"X-rays make people radioactive",
truth:false,
explain_th:"เอกซเรย์ไม่ทำให้นิวเคลียสของร่างกายกลายเป็นกัมมันตรังสี",
explain_en:"X-rays do not make the human body radioactive",
facts:[
{th:"เอกซเรย์เป็นคลื่นแม่เหล็กไฟฟ้า",en:"X-rays are electromagnetic"},
{th:"ใช้ถ่ายภาพทางการแพทย์",en:"Used in medical imaging"},
{th:"กระดูกดูดซับรังสีมากกว่า",en:"Bones absorb more X-rays"},
{th:"การตรวจใช้เวลาไม่นาน",en:"Exposure time is short"},
{th:"รังสีหยุดทันทีเมื่อปิดเครื่อง",en:"Radiation stops when the machine stops"},
{th:"ไม่มีสารกัมมันตรังสีถูกฉีด",en:"No radioactive material is injected"},
{th:"ใช้โดสต่ำ",en:"Dose is low"},
{th:"มีมาตรฐานความปลอดภัย",en:"Safety standards exist"},
{th:"ใช้กันทั่วโลก",en:"Used worldwide"},
{th:"ไม่ทำให้คนปล่อยรังสี",en:"Patients do not emit radiation"}
]
},

{
th:"โรงไฟฟ้านิวเคลียร์ระเบิดเหมือนระเบิดปรมาณู",
en:"Nuclear power plants explode like atomic bombs",
truth:false,
explain_th:"เชื้อเพลิงในโรงไฟฟ้านิวเคลียร์มีความเข้มข้นต่ำเกินกว่าจะเกิดระเบิดแบบระเบิดปรมาณู",
explain_en:"Reactor fuel is too low-enriched to explode like a nuclear bomb",
facts:[
{th:"ใช้ยูเรเนียมเสริมสมรรถนะต่ำ",en:"Low enriched uranium"},
{th:"มีแท่งควบคุมปฏิกิริยา",en:"Control rods manage reactions"},
{th:"ปฏิกิริยาเกิดช้า",en:"Reactions are controlled"},
{th:"ระเบิดปรมาณูต้องยูเรเนียมเข้มข้นสูง",en:"Bombs need highly enriched uranium"},
{th:"มีระบบหล่อเย็น",en:"Cooling systems exist"},
{th:"มีระบบป้องกันหลายชั้น",en:"Multiple safety barriers"},
{th:"ออกแบบเพื่อผลิตไฟฟ้า",en:"Designed for electricity"},
{th:"ไม่เกิด chain reaction แบบระเบิด",en:"Cannot create bomb-like chain reaction"},
{th:"มี containment building",en:"Containment buildings"},
{th:"ควบคุมด้วยวิศวกรรม",en:"Engineering safety systems"}
]
},

{
th:"เครื่องตรวจสนามบินอันตรายต่อสุขภาพ",
en:"Airport scanners are dangerous",
truth:false,
explain_th:"เครื่องสแกนสนามบินใช้รังสีระดับต่ำมากหรือคลื่นวิทยุ",
explain_en:"Airport scanners use extremely low radiation or radio waves",
facts:[
{th:"บางเครื่องใช้ millimeter wave",en:"Some use millimeter waves"},
{th:"บางเครื่องใช้ X-ray dose ต่ำมาก",en:"Some use very low X-ray"},
{th:"ตรวจเร็วมาก",en:"Scan time is short"},
{th:"โดสน้อยกว่าการบิน",en:"Less dose than flying"},
{th:"ผ่านมาตรฐานสากล",en:"International safety standards"},
{th:"ใช้ทั่วโลก",en:"Used worldwide"},
{th:"ตรวจจับวัตถุโลหะ",en:"Detects objects"},
{th:"คลื่นพลังงานต่ำ",en:"Low energy waves"},
{th:"ไม่สะสมรังสี",en:"Radiation does not accumulate"},
{th:"ปลอดภัยสำหรับผู้โดยสาร",en:"Safe for passengers"}
]
},

{
th:"โทรศัพท์มือถือปล่อยรังสีอันตราย",
en:"Mobile phones emit dangerous radiation",
truth:false,
explain_th:"มือถือปล่อยคลื่นวิทยุซึ่งเป็นรังสีไม่ก่อไอออไนซ์ จึงไม่มีพลังงานพอทำลาย DNA",
explain_en:"Phones emit radio waves which are non-ionizing and lack energy to damage DNA",
facts:[
{th:"มือถือใช้คลื่นวิทยุ",en:"Phones use radio waves"},
{th:"คลื่นวิทยุเป็นรังสีไม่ก่อไอออไนซ์",en:"Radio waves are non-ionizing"},
{th:"พลังงานต่ำกว่าเอกซเรย์",en:"Energy is lower than X-rays"},
{th:"ใช้สื่อสารกับเสาสัญญาณ",en:"Used to communicate with towers"},
{th:"มีมาตรฐาน SAR",en:"Phones have SAR limits"},
{th:"ใช้ทั่วโลก",en:"Used worldwide"},
{th:"พลังงานต่ำมาก",en:"Energy is very low"},
{th:"ไม่ทำให้อะตอมแตกตัว",en:"Cannot ionize atoms"},
{th:"คลื่นชนิดเดียวกับ WiFi",en:"Similar to Wi-Fi"},
{th:"งานวิจัยส่วนใหญ่ไม่พบความเสี่ยงชัดเจน",en:"Most studies show no clear risk"}
]
},


{
th:"การบินเครื่องบินทำให้ได้รับรังสี",
en:"Flying on airplanes exposes you to radiation",
truth:true,
explain_th:"เมื่อบินสูงขึ้น ชั้นบรรยากาศบางลงทำให้ได้รับรังสีคอสมิกมากขึ้น",
explain_en:"At high altitude the atmosphere is thinner so cosmic radiation increases",
facts:[
{th:"รังสีคอสมิกมาจากอวกาศ",en:"Cosmic rays come from space"},
{th:"ชั้นบรรยากาศช่วยป้องกันรังสี",en:"Atmosphere shields radiation"},
{th:"ยิ่งสูงยิ่งได้รับรังสีมาก",en:"Higher altitude means more radiation"},
{th:"นักบินได้รับโดสมากกว่า",en:"Pilots receive higher doses"},
{th:"การบินระยะไกลเพิ่มโดส",en:"Long flights increase dose"},
{th:"ยังอยู่ในระดับปลอดภัย",en:"Still considered safe"},
{th:"เป็นรังสีธรรมชาติ",en:"It is natural radiation"},
{th:"พบทั่วโลก",en:"Occurs everywhere"},
{th:"วัดเป็นหน่วย Sievert",en:"Measured in Sieverts"},
{th:"เป็นส่วนหนึ่งของ background radiation",en:"Part of background radiation"}
]
},

{
th:"หินแกรนิตปล่อยรังสี",
en:"Granite emits radiation",
truth:true,
explain_th:"หินแกรนิตมีธาตุยูเรเนียมและทอเรียมในปริมาณเล็กน้อยตามธรรมชาติ",
explain_en:"Granite contains small amounts of uranium and thorium naturally",
facts:[
{th:"ยูเรเนียมพบในธรรมชาติ",en:"Uranium exists in nature"},
{th:"ทอเรียมเป็นธาตุกัมมันตรังสี",en:"Thorium is radioactive"},
{th:"หินแกรนิตมีแร่หลายชนิด",en:"Granite contains many minerals"},
{th:"รังสีระดับต่ำมาก",en:"Radiation level is very low"},
{th:"พบในพื้นบ้านบางแห่ง",en:"Used in building materials"},
{th:"เป็น background radiation",en:"Part of background radiation"},
{th:"มีโพแทสเซียม-40",en:"Contains potassium-40"},
{th:"วัดได้ด้วย Geiger counter",en:"Can be measured"},
{th:"มีทั่วโลก",en:"Found worldwide"},
{th:"ไม่อันตรายในระดับทั่วไป",en:"Generally safe"}
]
},

{
th:"การฉายรังสีอาหารทำให้อาหารเป็นกัมมันตรังสี",
en:"Food irradiation makes food radioactive",
truth:false,
explain_th:"การฉายรังสีใช้พลังงานที่ไม่ทำให้อาหารกลายเป็นกัมมันตรังสี",
explain_en:"Food irradiation does not make food radioactive",
facts:[
{th:"ใช้ฆ่าเชื้อโรค",en:"Used to kill bacteria"},
{th:"ใช้รังสีแกมมา",en:"Gamma rays are used"},
{th:"ไม่ทำให้อะตอมกัมมันตรังสี",en:"Does not create radioactivity"},
{th:"ใช้ในอุตสาหกรรมอาหาร",en:"Used in food industry"},
{th:"เพิ่มอายุอาหาร",en:"Extends shelf life"},
{th:"ผ่านมาตรฐาน WHO",en:"Approved by WHO"},
{th:"ไม่มีสารกัมมันตรังสีตกค้าง",en:"No radioactive residue"},
{th:"ใช้ทั่วโลก",en:"Used worldwide"},
{th:"ฆ่าแมลงและแบคทีเรีย",en:"Kills insects and microbes"},
{th:"ปลอดภัยเมื่อควบคุมถูกต้อง",en:"Safe when regulated"}
]
},


{
th:"ถ่านหินไม่มีรังสีเลย",
en:"Coal has no radiation",
truth:false,
explain_th:"ถ่านหินมีธาตุกัมมันตรังสีธรรมชาติ เช่น ยูเรเนียมและทอเรียมในปริมาณเล็กน้อย",
explain_en:"Coal contains trace amounts of uranium and thorium",
facts:[
{th:"ถ่านหินเกิดจากซากพืช",en:"Coal comes from plants"},
{th:"มีแร่ธาตุหลายชนิด",en:"Contains minerals"},
{th:"ยูเรเนียมพบในถ่านหิน",en:"Uranium traces exist"},
{th:"ทอเรียมพบได้เช่นกัน",en:"Thorium can be present"},
{th:"เถ้าถ่านมีรังสีมากขึ้น",en:"Coal ash concentrates radiation"},
{th:"เป็น background radiation",en:"Part of natural radiation"},
{th:"พบในโรงไฟฟ้าถ่านหิน",en:"Observed in coal plants"},
{th:"ปริมาณต่ำ",en:"Levels are low"},
{th:"วัดได้ด้วยเครื่องตรวจรังสี",en:"Measurable"},
{th:"เป็นธรรมชาติ",en:"Occurs naturally"}
]
},

{
th:"น้ำทะเลมีรังสีธรรมชาติ",
en:"Seawater contains natural radiation",
truth:true,
explain_th:"น้ำทะเลมีโพแทสเซียม-40 และธาตุกัมมันตรังสีธรรมชาติอื่นๆ",
explain_en:"Seawater contains potassium-40 and other natural radionuclides",
facts:[
{th:"น้ำทะเลมีโพแทสเซียม",en:"Seawater contains potassium"},
{th:"K-40 เป็นกัมมันตรังสี",en:"K-40 is radioactive"},
{th:"มีธาตุจากหินบนโลก",en:"Elements come from rocks"},
{th:"มีทั่วมหาสมุทร",en:"Found in oceans"},
{th:"ระดับต่ำมาก",en:"Very low levels"},
{th:"เป็นธรรมชาติ",en:"Natural origin"},
{th:"พบในปลา",en:"Also in fish"},
{th:"เป็น background radiation",en:"Background radiation"},
{th:"วัดได้ด้วยเครื่องมือ",en:"Measurable"},
{th:"ไม่อันตราย",en:"Not dangerous"}
]
},

{
th:"มนุษย์มีรังสีในร่างกาย",
en:"Humans are naturally radioactive",
truth:true,
explain_th:"ร่างกายมนุษย์มีโพแทสเซียม-40 และคาร์บอน-14",
explain_en:"Humans contain potassium-40 and carbon-14",
facts:[
{th:"K-40 อยู่ในกล้ามเนื้อ",en:"K-40 in muscles"},
{th:"C-14 อยู่ในเซลล์",en:"C-14 in cells"},
{th:"เกิดตามธรรมชาติ",en:"Occurs naturally"},
{th:"อยู่ในอาหาร",en:"Comes from food"},
{th:"ระดับต่ำมาก",en:"Very low levels"},
{th:"ทุกคนมี",en:"Everyone has it"},
{th:"เป็น background radiation",en:"Background radiation"},
{th:"ไม่เป็นอันตราย",en:"Not harmful"},
{th:"วัดได้ด้วยเครื่องมือ",en:"Can be measured"},
{th:"มีตั้งแต่เกิด",en:"Present from birth"}
]
},

{
th:"รังสีมีอยู่ทุกที่บนโลก",
en:"Radiation exists everywhere",
truth:true,
explain_th:"โลกมีรังสีพื้นหลังจากดิน อวกาศ และร่างกายมนุษย์",
explain_en:"Background radiation comes from earth, space, and our bodies",
facts:[
{th:"มาจากอวกาศ",en:"Comes from space"},
{th:"มาจากดิน",en:"Comes from soil"},
{th:"มาจากอาหาร",en:"Comes from food"},
{th:"มาจากน้ำ",en:"Comes from water"},
{th:"มาจากร่างกาย",en:"From our bodies"},
{th:"มีทุกประเทศ",en:"Exists worldwide"},
{th:"ระดับต่างกัน",en:"Levels vary"},
{th:"วัดได้ด้วยเครื่องมือ",en:"Measurable"},
{th:"เรียกว่า background radiation",en:"Called background radiation"},
{th:"มีมาตั้งแต่โลกเกิด",en:"Existed since Earth formed"}
]
},

{
th:"เครื่องตรวจโลหะสนามบินใช้รังสี",
en:"Airport metal detectors use radiation",
truth:false,
explain_th:"เครื่องตรวจโลหะใช้สนามแม่เหล็กไฟฟ้า ไม่ใช่รังสีไอออไนซ์",
explain_en:"Metal detectors use electromagnetic fields not ionizing radiation",
facts:[
{th:"ใช้สนามแม่เหล็ก",en:"Uses magnetic fields"},
{th:"ตรวจจับโลหะ",en:"Detects metal"},
{th:"ไม่มีเอกซเรย์",en:"No X-rays"},
{th:"พลังงานต่ำ",en:"Low energy"},
{th:"ใช้ทั่วโลก",en:"Used worldwide"},
{th:"ปลอดภัย",en:"Safe"},
{th:"ทำงานด้วยกระแสไฟฟ้า",en:"Works with electric current"},
{th:"ไม่มีรังสีไอออไนซ์",en:"No ionizing radiation"},
{th:"ตรวจเร็ว",en:"Fast scanning"},
{th:"มาตรฐานสากล",en:"International standards"}
]
},

{
th:"แสงแดดมีรังสีอัลตราไวโอเลต",
en:"Sunlight contains ultraviolet radiation",
truth:true,
explain_th:"ดวงอาทิตย์ปล่อยรังสี UV ซึ่งสามารถทำให้ผิวไหม้ได้",
explain_en:"The sun emits UV radiation that can burn skin",
facts:[
{th:"UV มาจากดวงอาทิตย์",en:"UV comes from the sun"},
{th:"มี UVA UVB",en:"Includes UVA and UVB"},
{th:"ทำให้ผิวไหม้",en:"Causes sunburn"},
{th:"ทำให้เกิดวิตามิน D",en:"Helps produce vitamin D"},
{th:"ทะลุชั้นบรรยากาศบางส่วน",en:"Partly penetrates atmosphere"},
{th:"โอโซนช่วยป้องกัน",en:"Ozone layer protects"},
{th:"พลังงานสูงกว่าแสงที่มองเห็น",en:"Higher energy than visible light"},
{th:"พบในแสงแดดทุกวัน",en:"Present in sunlight"},
{th:"ใช้ฆ่าเชื้อได้",en:"Used for sterilization"},
{th:"มากเกินไปเป็นอันตราย",en:"Too much is harmful"}
]
},

{
th:"รังสีแกมมามีพลังงานสูงมาก",
en:"Gamma rays have very high energy",
truth:true,
explain_th:"รังสีแกมมาเป็นคลื่นแม่เหล็กไฟฟ้าที่มีพลังงานสูงที่สุดชนิดหนึ่งในสเปกตรัม",
explain_en:"Gamma rays are among the highest-energy electromagnetic waves",
facts:[
{th:"รังสีแกมมามาจากนิวเคลียสอะตอม",en:"Gamma rays come from atomic nuclei"},
{th:"เป็นคลื่นแม่เหล็กไฟฟ้า",en:"They are electromagnetic waves"},
{th:"พลังงานสูงกว่าเอกซเรย์",en:"Higher energy than X-rays"},
{th:"ทะลุผ่านวัสดุได้ดี",en:"Highly penetrating"},
{th:"ต้องใช้ตะกั่วป้องกัน",en:"Lead can shield them"},
{th:"เกิดจากการสลายกัมมันตรังสี",en:"Produced in radioactive decay"},
{th:"ใช้ในทางการแพทย์",en:"Used in medicine"},
{th:"ใช้ฆ่าเชื้ออุปกรณ์",en:"Used for sterilization"},
{th:"ตรวจพบด้วยเครื่องตรวจรังสี",en:"Detected with radiation detectors"},
{th:"อยู่ในสเปกตรัมเดียวกับแสง",en:"Part of electromagnetic spectrum"}
]
},

{
th:"รังสีสามารถใช้รักษามะเร็งได้",
en:"Radiation can be used to treat cancer",
truth:true,
explain_th:"การฉายรังสีใช้ทำลาย DNA ของเซลล์มะเร็งเพื่อหยุดการแบ่งตัว",
explain_en:"Radiation therapy damages cancer cell DNA to stop growth",
facts:[
{th:"เรียกว่า Radiation Therapy",en:"Called radiation therapy"},
{th:"ใช้เอกซเรย์พลังงานสูง",en:"Uses high energy X-rays"},
{th:"ทำลาย DNA เซลล์มะเร็ง",en:"Damages cancer DNA"},
{th:"เซลล์มะเร็งแบ่งตัวเร็ว",en:"Cancer cells divide quickly"},
{th:"สามารถควบคุมทิศทางลำรังสี",en:"Beams can be targeted"},
{th:"ใช้ร่วมกับเคมีบำบัด",en:"Often combined with chemotherapy"},
{th:"ใช้รักษาหลายชนิดของมะเร็ง",en:"Treats many cancers"},
{th:"ต้องวางแผนการรักษา",en:"Requires treatment planning"},
{th:"มีเครื่อง Linear Accelerator",en:"Uses linear accelerator"},
{th:"เป็นการรักษาทางการแพทย์",en:"Medical treatment"}
]
},

{
th:"รังสีเบต้าเป็นอนุภาค",
en:"Beta radiation is a particle",
truth:true,
explain_th:"รังสีเบต้าคืออิเล็กตรอนหรือโพซิตรอนที่ปล่อยออกจากนิวเคลียส",
explain_en:"Beta radiation consists of electrons or positrons emitted from nuclei",
facts:[
{th:"เป็นอนุภาค",en:"It is a particle"},
{th:"เป็นอิเล็กตรอน",en:"Can be an electron"},
{th:"หรือโพซิตรอน",en:"Or a positron"},
{th:"เกิดจากการสลายตัว",en:"Produced in radioactive decay"},
{th:"ทะลุผ่านกระดาษได้",en:"Penetrates paper"},
{th:"หยุดได้ด้วยอะลูมิเนียม",en:"Stopped by aluminum"},
{th:"มีพลังงานปานกลาง",en:"Medium energy"},
{th:"ใช้ในงานวิจัย",en:"Used in research"},
{th:"ตรวจพบได้ด้วยเครื่องมือ",en:"Detectable"},
{th:"เป็นรังสีไอออไนซ์",en:"Ionizing radiation"}
]
},

{
th:"รังสีแอลฟ่าหยุดได้ด้วยกระดาษ",
en:"Alpha radiation can be stopped by paper",
truth:true,
explain_th:"รังสีแอลฟ่ามีพลังทะลุทะลวงต่ำและหยุดได้ง่าย",
explain_en:"Alpha particles have very low penetration power",
facts:[
{th:"เป็นอนุภาคฮีเลียม",en:"Alpha is helium nucleus"},
{th:"มีมวลมาก",en:"Has high mass"},
{th:"พลังทะลุทะลวงต่ำ",en:"Low penetration"},
{th:"หยุดได้ด้วยกระดาษ",en:"Stopped by paper"},
{th:"หยุดได้ด้วยผิวหนัง",en:"Stopped by skin"},
{th:"อันตรายเมื่อเข้าสู่ร่างกาย",en:"Dangerous if inhaled"},
{th:"เกิดจากธาตุกัมมันตรังสีหนัก",en:"From heavy radioactive elements"},
{th:"พบในยูเรเนียม",en:"Found in uranium decay"},
{th:"ตรวจพบด้วยเครื่องตรวจรังสี",en:"Detectable"},
{th:"เป็นรังสีไอออไนซ์",en:"Ionizing radiation"}
]
},

{
th:"เอกซเรย์เป็นรังสีไอออไนซ์",
en:"X-rays are ionizing radiation",
truth:true,
explain_th:"เอกซเรย์มีพลังงานสูงพอที่จะดึงอิเล็กตรอนออกจากอะตอมได้",
explain_en:"X-rays have enough energy to remove electrons from atoms",
facts:[
{th:"เป็นคลื่นแม่เหล็กไฟฟ้า",en:"Electromagnetic waves"},
{th:"พลังงานสูง",en:"High energy"},
{th:"ใช้ถ่ายภาพทางการแพทย์",en:"Used in medical imaging"},
{th:"ทำให้เกิดไอออไนเซชัน",en:"Causes ionization"},
{th:"ทะลุผ่านเนื้อเยื่อ",en:"Penetrates tissue"},
{th:"กระดูกดูดซับมากกว่า",en:"Bone absorbs more"},
{th:"ใช้ใน CT scan",en:"Used in CT scan"},
{th:"ต้องควบคุมโดส",en:"Dose must be controlled"},
{th:"มีมาตรฐานความปลอดภัย",en:"Safety standards exist"},
{th:"ใช้ทั่วโลก",en:"Used worldwide"}
]
},

{
th:"เรดอนเป็นก๊าซกัมมันตรังสี",
en:"Radon is a radioactive gas",
truth:true,
explain_th:"เรดอนเป็นก๊าซที่เกิดจากการสลายตัวของยูเรเนียมในดิน",
explain_en:"Radon gas forms from uranium decay in soil",
facts:[
{th:"เกิดจากยูเรเนียม",en:"Comes from uranium"},
{th:"เป็นก๊าซ",en:"It is a gas"},
{th:"ไม่มีสีไม่มีกลิ่น",en:"Colorless and odorless"},
{th:"พบในดิน",en:"Found in soil"},
{th:"เข้าบ้านผ่านพื้น",en:"Can enter houses"},
{th:"เป็นรังสีธรรมชาติ",en:"Natural radiation"},
{th:"พบทั่วโลก",en:"Found worldwide"},
{th:"วัดได้ด้วยเครื่องมือ",en:"Can be measured"},
{th:"สะสมในอาคารได้",en:"Can accumulate indoors"},
{th:"เกี่ยวข้องกับมะเร็งปอด",en:"Linked to lung cancer"}
]
},

{
th:"เครื่อง CT scan ใช้เอกซเรย์",
en:"CT scan uses X-rays",
truth:true,
explain_th:"CT scan ใช้เอกซเรย์หมุนรอบร่างกายเพื่อสร้างภาพตัดขวาง",
explain_en:"CT scanners rotate X-rays around the body to create cross-sectional images",
facts:[
{th:"ใช้เอกซเรย์",en:"Uses X-rays"},
{th:"สร้างภาพตัดขวาง",en:"Creates cross sections"},
{th:"หมุนรอบร่างกาย",en:"Rotates around patient"},
{th:"ใช้คอมพิวเตอร์ประมวลผล",en:"Computer processing"},
{th:"ให้ภาพละเอียด",en:"High detail images"},
{th:"ใช้ในโรงพยาบาล",en:"Used in hospitals"},
{th:"ตรวจอวัยวะภายใน",en:"Examines organs"},
{th:"ใช้วินิจฉัยโรค",en:"Used for diagnosis"},
{th:"มีการควบคุมโดส",en:"Dose controlled"},
{th:"เป็นเทคโนโลยีการแพทย์",en:"Medical technology"}
]
},

{
th:"รังสีคอสมิกมาจากอวกาศ",
en:"Cosmic radiation comes from space",
truth:true,
explain_th:"รังสีคอสมิกเป็นอนุภาคพลังงานสูงจากดวงอาทิตย์และกาแล็กซี",
explain_en:"Cosmic rays are high-energy particles from the sun and galaxies",
facts:[
{th:"มาจากอวกาศ",en:"Comes from space"},
{th:"มาจากดวงอาทิตย์",en:"From the sun"},
{th:"พลังงานสูง",en:"High energy"},
{th:"ชนกับบรรยากาศโลก",en:"Hits atmosphere"},
{th:"สร้างอนุภาครอง",en:"Creates secondary particles"},
{th:"นักบินได้รับมากขึ้น",en:"Pilots receive more"},
{th:"พบทั่วโลก",en:"Global"},
{th:"เป็น background radiation",en:"Background radiation"},
{th:"วัดได้",en:"Measurable"},
{th:"มีมาตั้งแต่กำเนิดโลก",en:"Since early Earth"}
]
},

{
th:"เครื่องตรวจรังสีเรียกว่า Geiger counter",
en:"Radiation detectors are called Geiger counters",
truth:true,
explain_th:"Geiger counter เป็นเครื่องมือที่ใช้ตรวจจับรังสีไอออไนซ์",
explain_en:"A Geiger counter detects ionizing radiation",
facts:[
{th:"ใช้ตรวจรังสี",en:"Detects radiation"},
{th:"ใช้ท่อ Geiger",en:"Uses Geiger tube"},
{th:"ตรวจ alpha beta gamma",en:"Detects alpha beta gamma"},
{th:"ให้เสียงคลิก",en:"Produces clicking sound"},
{th:"ใช้ในงานวิทยาศาสตร์",en:"Used in science"},
{th:"ใช้ในโรงไฟฟ้านิวเคลียร์",en:"Used in nuclear facilities"},
{th:"ใช้ในงานความปลอดภัย",en:"Used in safety"},
{th:"พกพาได้",en:"Portable"},
{th:"ใช้วัดระดับรังสี",en:"Measures radiation"},
{th:"เป็นเครื่องมือพื้นฐาน",en:"Basic detector"}
]
},

{
th:"โลกได้รับรังสีพื้นหลังตามธรรมชาติ",
en:"Earth receives natural background radiation",
truth:true,
explain_th:"รังสีพื้นหลังมาจากดิน อวกาศ อาหาร และร่างกายมนุษย์",
explain_en:"Background radiation comes from soil, space, food, and our bodies",
facts:[
{th:"มาจากดิน",en:"From soil"},
{th:"มาจากอวกาศ",en:"From space"},
{th:"มาจากอาหาร",en:"From food"},
{th:"มาจากน้ำ",en:"From water"},
{th:"มาจากร่างกาย",en:"From our bodies"},
{th:"พบทั่วโลก",en:"Found worldwide"},
{th:"ระดับต่างกัน",en:"Levels vary"},
{th:"วัดได้ด้วยเครื่องมือ",en:"Measurable"},
{th:"เป็นธรรมชาติ",en:"Natural"},
{th:"มีมาตั้งแต่โลกเกิด",en:"Since Earth formed"}
]
}

]

let currentMyth

/* FUNCTIONS */

function setPlayers(n){

players=[]
alive=[]
panic=0

for(let i=0;i<n;i++){
players.push({role:"Expert",hint:null})
alive.push(i)
}

spy=Math.floor(Math.random()*n)
players[spy].role="Spy"

updateAlive()
updatePanic()

startRound()

}

function updateAlive(){
document.getElementById("alivePanel").classList.remove("hidden")

let area=document.getElementById("aliveList")
area.innerHTML=""

alive.forEach(p=>{
let d=document.createElement("div")
d.innerText=text[lang].player+" "+(p+1)
area.appendChild(d)
})
}

function updatePanic(){

document.getElementById("panicPanel").classList.remove("hidden")

let meter=""

for(let i=0;i<PANIC_LIMIT;i++){
meter+= i<panic ? "☢ " : "○ "
}

document.getElementById("panicMeter").innerText=meter
}

function startRound(){

currentMyth=myths[Math.floor(Math.random()*myths.length)]

let hintPool=[...currentMyth.facts]

alive.forEach(p=>{
if(players[p].role==="Expert"){
players[p].hint=hintPool.pop()
}else{
players[p].hint=null
}
})

playerTurn=0
showRole()

}

function showRole(){

hideAll()
document.getElementById("alivePanel").classList.remove("hidden")
document.getElementById("panicPanel").classList.remove("hidden")
document.getElementById("roleScreen").classList.remove("hidden")

document.getElementById("roleInfo").classList.add("hidden")

let p=alive[playerTurn]

document.getElementById("playerTitle").innerText=text[lang].player+" "+(p+1)

document.getElementById("roleText").innerText=
players[p].role==="Spy"?"🕵 SPY":"🧑‍🔬 EXPERT"

if(players[p].hint){
document.getElementById("hintText").innerText=text[lang].hint+": "+players[p].hint[lang]
}else{
document.getElementById("hintText").innerText=""
}

}

function revealRole(){
document.getElementById("roleInfo").classList.remove("hidden")
}

function nextPlayer(){

playerTurn++

if(playerTurn>=alive.length){
startDiscussion()
return
}

showRole()

}

let timerInterval

function startDiscussion(){

hideAll()
document.getElementById("discussion").classList.remove("hidden")

document.getElementById("mythText").innerText=currentMyth[lang]

let t=60

document.getElementById("timer").innerText=t

timerInterval=setInterval(()=>{

t--
document.getElementById("timer").innerText=t

if(t<=0){
clearInterval(timerInterval)
startMythVote()
}

},1000)

}

function skipDiscussion(){
clearInterval(timerInterval)
startMythVote()
}

function startMythVote(){

hideAll()
document.getElementById("voteMyth").classList.remove("hidden")

mythVotes=[]
voteTurn=0

showVoteTurn()

}

function showVoteTurn(){
document.getElementById("votePlayer").innerText=text[lang].player+" "+(alive[voteTurn]+1)
}

function voteMyth(v){

mythVotes.push(v)
voteTurn++

if(voteTurn>=alive.length){
finishMythVote()
}else{
showVoteTurn()
}

}

function finishMythVote(){

hideAll()

document.getElementById("mythResult").classList.remove("hidden")

document.getElementById("mythAnswer").innerText=
currentMyth.truth?"TRUE":"FALSE"

document.getElementById("mythExplain").innerText=
currentMyth["explain_"+lang]

let trueVotes=mythVotes.filter(v=>v).length
let result=trueVotes>mythVotes.length/2

if(result!==currentMyth.truth){

panic++
updatePanic()

if(panic>=PANIC_LIMIT){
showResult(text[lang].panicLose)
}

}

}

function showFact(){

hideAll()

document.getElementById("factScreen").classList.remove("hidden")

let f=currentMyth.facts[Math.floor(Math.random()*currentMyth.facts.length)]

document.getElementById("factText").innerText=f[lang]

}

function startSpyVote(){

spyVotes={}
spyTurn=0
showSpyVote()

}

function showSpyVote(){

hideAll()
document.getElementById("spyVote").classList.remove("hidden")

let p=alive[spyTurn]

document.getElementById("spyVotePlayer").innerText=text[lang].player+" "+(p+1)

let area=document.getElementById("spyButtons")
area.innerHTML=""

alive.forEach(i=>{
let b=document.createElement("button")
b.innerText=text[lang].player+" "+(i+1)
b.onclick=()=>voteSpy(i)
area.appendChild(b)
})

}

function voteSpy(i){

if(!spyVotes[i]) spyVotes[i]=0
spyVotes[i]++

spyTurn++

if(spyTurn>=alive.length){
finishSpyVote()
}else{
showSpyVote()
}

}

function finishSpyVote(){

let max=0
let suspect=null

for(let p in spyVotes){
if(spyVotes[p]>max){
max=spyVotes[p]
suspect=parseInt(p)
}
}

showElimination(suspect)

}

function showElimination(p){

hideAll()

document.getElementById("elimination").classList.remove("hidden")

document.getElementById("elimText").innerText=
text[lang].player+" "+(p+1)+" eliminated"

eliminatedPlayer=p

}

function continueGame(){

alive=alive.filter(p=>p!==eliminatedPlayer)

updateAlive()

if(eliminatedPlayer===spy){
showResult(text[lang].expertWin)
return
}

if(alive.length===2 && alive.includes(spy)){
showResult(text[lang].spyWin)
return
}

startRound()

}

function showResult(t){

hideAll()
document.getElementById("result").classList.remove("hidden")

document.getElementById("resultText").innerText=t

}

function resetGame(){

players=[]
alive=[]
panic=0

goHome()

}

applyLang()
goHome()