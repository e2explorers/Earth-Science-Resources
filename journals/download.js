// Download completed journal responses as a PDF.
const journalDownload = document.getElementById("download");
journalDownload.addEventListener("click", async () => {
 const status=document.getElementById("status");
 const name=document.querySelector('[data-key="name"]').value.trim();
 if(!name){status.textContent="Enter your name before downloading.";document.querySelector('[data-key="name"]').focus();return}
 journalDownload.disabled=true;
 try{
  const {PDFDocument,StandardFonts,rgb}=PDFLib;
  const pdf=await PDFDocument.create(), font=await pdf.embedFont(StandardFonts.Helvetica), bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  const clean=s=>s.normalize("NFKD").replace(/[₀-₉]/g,c=>String(c.charCodeAt(0)-8320)).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,"-").replace(/→/g,"->");
  let page,y;
  function newPage(){page=pdf.addPage([612,792]);y=746}
  function lines(s,f,size){let out=[];for(const para of clean(s).split("\n")){let line="";for(const word of para.split(/\s+/)){let test=line?line+" "+word:word;try{if(f.widthOfTextAtSize(test,size)>516&&line){out.push(line);line=word}else line=test}catch{throw Error("A character cannot be encoded")}}out.push(line)}return out}
  function draw(s,f,size){for(const line of lines(s,f,size)){if(y<50)newPage();if(line)page.drawText(line,{x:48,y,font:f,size,color:rgb(.12,.23,.32)});y-=size+5}}
  newPage();draw(document.title,bold,18);draw(name+" | "+document.querySelector('[data-key="date"]').value,font,11);y-=12;
  document.querySelectorAll("textarea[data-key]").forEach(f=>{if(y<100)newPage();draw(f.parentElement.firstChild.textContent.trim(),bold,11);draw(f.value.trim()||"[No response]",font,11);y-=12});
  const bytes=await pdf.save(),url=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"})),a=document.createElement("a");a.href=url;a.download="Earth_Science_Journal_"+name.replace(/[^a-zA-Z0-9]+/g,"_")+".pdf";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent="PDF downloaded. Submit it in your class assignment.";
 }catch(e){status.textContent="PDF could not be created. Use Print / Save PDF to preserve all characters."}finally{journalDownload.disabled=false}
});