const OWNER = "saad-shaikh-256";
const REPO = "LeetCode-Solution";
const BRANCH = "main";
const API = `https://api.github.com/repos/${OWNER}/${REPO}`;

const $ = (id) => document.getElementById(id);
const fields = ["problemNumber","difficulty","problemTitle","language","handle","caption","codeInput"];
let solutions = [];

function parseFilename(filename) {
  const base = filename.replace(/\\.js$/i, "");
  const match = base.match(/^(\\d+)[- _]+(.+)$/);
  return { number: match ? match[1] : "", title: (match ? match[2] : base).replace(/[-_]/g, " ").trim() };
}

async function loadSolutions() {
  const select = $("problemSelect");
  try {
    const response = await fetch(`${API}/contents?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(response.status === 403 ? "GitHub API rate limit reached. Paste code manually for now." : "Could not load repository files.");
    const files = await response.json();
    solutions = files.filter(file => file.type === "file" && file.name.toLowerCase().endsWith(".js"))
      .sort((a,b) => a.name.localeCompare(b.name, undefined, {numeric:true}));
    select.innerHTML = '<option value="">Select a solution…</option>' + solutions.map((file,i) => {
      const info = parseFilename(file.name);
      return `<option value="${i}">${info.number ? info.number + " · " : ""}${escapeHtml(info.title)}</option>`;
    }).join("");
    $("repoStatus").textContent = `${solutions.length} JavaScript solutions found on the main branch.`;
    if (!solutions.length) $("repoStatus").textContent = "No JavaScript solution files found. You can paste code manually.";
  } catch (error) {
    select.innerHTML = '<option value="">Choose manually / paste code</option>';
    $("repoStatus").textContent = error.message;
  }
}

async function selectSolution() {
  const file = solutions[Number($("problemSelect").value)];
  if (!file) return;
  $("repoStatus").textContent = "Loading solution…";
  try {
    const response = await fetch(file.download_url);
    if (!response.ok) throw new Error("Unable to fetch this solution.");
    const code = await response.text();
    const info = parseFilename(file.name);
    $("problemNumber").value = info.number;
    $("problemTitle").value = info.title;
    $("language").value = "JavaScript";
    $("codeInput").value = code.trimEnd();
    $("repoStatus").textContent = "Loaded from your main branch · " + file.name;
    updatePreview();
  } catch (error) { $("repoStatus").textContent = error.message; }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function highlightLine(line) {
  const pattern = /(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/.*|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\x60(?:\\\\.|[^\x60\\\\])*\x60|\\b(?:const|let|var|function|return|if|else|for|while|new|class|this|true|false|null|undefined|async|await|throw|try|catch)\\b|\\b\\d+(?:\\.\\d+)?\\b|\\b[A-Za-z_$][\\w$]*(?=\\s*\\()|===|!==|=>|==|!=|<=|>=|&&|\\|\\||[+*/%=<>!-])/g;
  let result = "", last = 0, match;
  while ((match = pattern.exec(line)) !== null) {
    result += escapeHtml(line.slice(last, match.index));
    const token = match[0];
    let cls = "tok-operator";
    if (/^\\/\\//.test(token) || /^\\/\\*/.test(token)) cls = "tok-comment";
    else if (/^["'\x60]/.test(token)) cls = "tok-string";
    else if (/^\\d/.test(token)) cls = "tok-number";
    else if (/^(const|let|var|function|return|if|else|for|while|new|class|this|true|false|null|undefined|async|await|throw|try|catch)$/.test(token)) cls = "tok-key";
    else if (/^[A-Za-z_$]/.test(token)) cls = "tok-function";
    result += `<span class="${cls}">${escapeHtml(token)}</span>`;
    last = pattern.lastIndex;
  }
  return result + escapeHtml(line.slice(last));
}

function updatePreview() {
  const number = $("problemNumber").value.trim();
  const title = $("problemTitle").value.trim() || "A problem worth solving.";
  const difficulty = $("difficulty").value;
  const language = $("language").value;
  const code = $("codeInput").value || "";
  $("previewNumber").textContent = number ? number.padStart(3,"0") : "—";
  $("previewTitle").textContent = title;
  $("previewDifficulty").textContent = difficulty.toUpperCase();
  $("previewDifficulty").className = "difficulty-pill " + difficulty.toLowerCase();
  $("previewLanguage").textContent = language.toUpperCase();
  $("previewFilename").textContent = (number ? number + "-" : "") + (title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "solution") + (language === "Python" ? ".py" : language === "Java" ? ".java" : language === "C++" ? ".cpp" : ".js");
  $("previewCaption").textContent = $("caption").value.trim() || "Consistency is built one problem at a time.";
  $("previewHandle").textContent = ($("handle").value.trim() || "YOUR NAME").toUpperCase();
  const lines = code.split("\n");
  $("lineCount").textContent = code ? lines.length + (lines.length === 1 ? " line" : " lines") : "0 lines";
  const preview = $("previewCode");
  if (!code.trim()) {
    preview.innerHTML = '<span class="placeholder-code">// Your solution will appear here</span>';
    return;
  }
  preview.innerHTML = lines.map((line,i) => `<div class="code-line"><span class="line-no">${i+1}</span><span class="line-content">${highlightLine(line) || " "}</span></div>`).join("");
}

function getPostCaption() {
  const number = $("problemNumber").value.trim();
  const title = $("problemTitle").value.trim() || "another coding problem";
  const difficulty = $("difficulty").value;
  const url = number ? `https://leetcode.com/problems/${title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}/` : "";
  return `Problem solved: ${number ? "#" + number + " · " : ""}${title} ( ${difficulty} ).\n\nWorking through problems one solution at a time. Every challenge is a chance to improve problem-solving, sharpen fundamentals, and stay consistent.\n\n${url ? url + "\n\n" : ""}#LeetCode #ProblemSolving #JavaScript #CodingJourney #100DaysOfCode`;
}

function copyComputedStyles(source, target) {
  const computed = getComputedStyle(source);
  let style = "";
  for (const property of computed) style += property + ":" + computed.getPropertyValue(property) + ";";
  target.setAttribute("style", style);
  for (let i = 0; i < source.children.length; i++) {
    if (target.children[i]) copyComputedStyles(source.children[i], target.children[i]);
  }
}

async function downloadCard() {
  const button = $("downloadBtn");
  button.disabled = true; button.textContent = "Preparing image…";
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const original = $("socialCard");
    const clone = original.cloneNode(true);
    copyComputedStyles(original, clone);
    clone.style.width = "432px";
    clone.style.height = "540px";
    clone.style.maxHeight = "none";
    clone.style.position = "static";
    clone.style.boxShadow = "none";
    const code = clone.querySelector(".code-body");
    code.style.fontSize = "8px";
    code.style.overflow = "hidden";
    const svgMarkup = new XMLSerializer().serializeToString(clone);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xhtml="http://www.w3.org/1999/xhtml" width="1080" height="1350" viewBox="0 0 432 540"><foreignObject x="0" y="0" width="432" height="540"><div xmlns="http://www.w3.org/1999/xhtml">' + svgMarkup + '</div></foreignObject></svg>';
    const imageUrl = URL.createObjectURL(new Blob([svg], {type:"image/svg+xml;charset=utf-8"}));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080; canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#f1e9df"; ctx.fillRect(0,0,1080,1350);
      ctx.drawImage(img,0,0,1080,1350);
      URL.revokeObjectURL(imageUrl);
      canvas.toBlob((png) => {
        if (!png) {
          $("actionStatus").textContent = "Image export failed. Try Chrome or Edge.";
        } else {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(png);
          link.download = `leetcode-${$("problemNumber").value || "solution"}-linkedin.png`;
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
          $("actionStatus").textContent = "Your 1080 × 1350 PNG is ready.";
        }
        button.disabled = false; button.innerHTML = "<span>↓</span> Export PNG";
      }, "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      button.disabled = false; button.innerHTML = "<span>↓</span> Export PNG";
      $("actionStatus").textContent = "Export failed in this browser. Try Chrome or Edge.";
    };
    img.src = imageUrl;
  } catch (error) {
    button.disabled = false; button.innerHTML = "<span>↓</span> Export PNG";
    $("actionStatus").textContent = "Export error: " + error.message;
  }
}

fields.forEach(id => $(id).addEventListener("input", updatePreview));
$("problemSelect").addEventListener("change", selectSolution);
$("downloadBtn").addEventListener("click", downloadCard);
$("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(getPostCaption());
    $("actionStatus").textContent = "LinkedIn caption copied to clipboard.";
  } catch { $("actionStatus").textContent = "Clipboard access unavailable. You can copy the caption manually."; }
});
updatePreview();
loadSolutions();
