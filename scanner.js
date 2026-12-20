const dairy = [
  "sharp cheddar cheese",
  "cheddar cheese",
  "ice cream",
  "cream cheese",
  "cottage cheese",
  "cheese",
  "paneer",
  "buttermilk",
  "butter",
  "ghee",
  "greek yogurt",
  "yogurt",
  "yoghurt",
  "curd",
  "dahi",
  "lassi",
  "chaas",
  "shrikhand",
  "fresh cream",
  "cream",
  "kefir",
  "kulfi",
  "milk powder",
  "condensed milk",
  "toned milk",
  "fresh milk",
  "milk",
];
const foods = [
  "peanut butter",
  "dairy milk",
  "milk chocolate",
  "chocolate",
  "milk biscuits",
  "milk bread",
  "almond milk",
  "coconut milk",
  "soy milk",
  "oat milk",
  "biscuits",
  "biscuit",
  "cookies",
  "bread",
  "pasta",
  "penne",
  "tomatoes",
  "tomato",
  "spinach",
  "palak",
  "poha",
  "rice",
  "oats",
  "noodles",
  "juice",
  "flour",
  "banana",
  "apple",
  "carrot",
  "egg",
  "eggs",
  "broccoli",
  "avocado",
  "lemon",
  "grains",
  "dal",
  "atta",
  "sugar",
  "salt",
  "coffee",
  "tea",
  "ketchup",
  "jam",
  "honey",
];

export function productFromLabel(lines) {
  const candidates = new Map();
  for (const line of lines) {
    const parts = line
      .toLowerCase()
      .split(
        /\b(?:ingredients?|contains?|allergens?|nutritional|nutrition|made (?:from|with)|manufactured by)\b/,
      );
    const title = parts[0]
      .replace(/\b(?:mi1k|mlik)\b/g, "milk")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (
      !/\b(?:protein|serving|calories|fat|sodium|per 100|solids|powdered ingredients)\b/.test(
        title,
      )
    ) {
      const padded = " " + title + " ";
      const match = [...foods, ...dairy].sort((a,b)=>b.length-a.length).find((name) =>
        padded.includes(" " + name + " "),
      );
      if (match)
        candidates.set(match, {kind: dairy.includes(match) ? "Dairy" : undefined,
          name: title.length <= 60 && !/\b(?:date|category|company|co|ltd|recipe|with)\b/.test(title) ? title : match});
    }
    if (parts.length > 1) break;
  }
  if (candidates.size > 1) candidates.delete("milk");
  if (candidates.size !== 1) return { name: "" };
  const [[, {name, kind}]] = candidates;
  return { name: name[0].toUpperCase() + name.slice(1), kind };
}

export async function readLabel(worker, file) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const longest = Math.max(bitmap.width, bitmap.height);
  const scale = Math.min(
    2,
    Math.max(2000 / longest, Math.min(1, 2600 / longest)),
  );
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const first = (await worker.recognize(canvas)).data;
  if (first.confidence >= 65 && productFromLabel(first.text.split("\n")).name && dateFromLabel(first.text.split("\n")).exp)
    return first.text;
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = image.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const gray =
      0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    pixels[i] = pixels[i + 1] = pixels[i + 2] = (gray - 128) * 1.65 + 128;
  }
  ctx.putImageData(image, 0, 0);
  await worker.setParameters({ tessedit_pageseg_mode: "11" });
  const second = (await worker.recognize(canvas)).data;
  // Keep each OCR pass intact so an ingredients heading cannot hide a
  // product title found only by the second pass.
  const score = data => (productFromLabel(data.text.split("\n")).name ? 100 : 0)
    + (dateFromLabel(data.text.split("\n")).exp ? 100 : 0) + data.confidence;
  const best = score(second) > score(first) ? second : first;
  const other = best === first ? second : first;
  const date = dateFromLabel(best.text.split("\n"));
  return best.text + (!date.exp ? "\n" + other.text.split("\n").filter(line => /\b(?:EXP|EXPIRY|USE[ -]?BY|BEST[ -]?BEFORE)\b/i.test(line)).join("\n") : "");
}

export function dateFromLabel(lines) {
  const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  for (let i=0;i<lines.length;i++) {
    const label=lines[i].match(/\b(?:EXP(?:IRY|IRES|IRATION)?|USE[ -]?BY|BEST[ -]?BEFORE|BBE?)\b/i);
    if(!label) continue;
    let value=lines[i].slice(label.index);
    if(lines[i+1] && !/\b(?:MFG|PKD|MANUFACT|PACK|LOT|BATCH)\b/i.test(lines[i+1])) value+=' '+lines[i+1];
    const pattern=/\b(JAN[A-Z]*|FEB[A-Z]*|MAR[A-Z]*|APR[A-Z]*|MAY|JUN[A-Z]*|JUL[A-Z]*|AUG[A-Z]*|SEP[A-Z]*|OCT[A-Z]*|NOV[A-Z]*|DEC[A-Z]*)[\s./-]+(\d{1,2})[\s,./-]+(\d{4}|\d{2})\b/i;
    let m=value.match(pattern),day,month,year;
    if(m) {month=months.indexOf(m[1].slice(0,3).toUpperCase())+1;day=+m[2];year=+m[3];}
    else {
      m=value.match(/\b(\d{1,2})[\s./-]+(\d{1,2}|[A-Z]{3,9})[\s,./-]+(\d{4}|\d{2})\b/i);
      if(!m) continue;
      day=+m[1];month=/^\d+$/.test(m[2])?+m[2]:months.indexOf(m[2].slice(0,3).toUpperCase())+1;year=+m[3];
    }
    if(year<100)year+=2000;
    const exp=[year,String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
    if(!isNaN(Date.parse(exp)) && new Date(exp).toISOString().slice(0,10)===exp)return {exp,type:/BEST|BB/i.test(label[0])?'Best-before':'Use-by'};
  }
  return {exp:'',type:'Unknown'};
}
