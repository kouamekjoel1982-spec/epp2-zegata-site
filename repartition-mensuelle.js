(()=>{"use strict";
const KEY="epp2_repartitions_v1", $=id=>document.getElementById(id);
const cpCols=["Écriture","Poésie","Lecture","Exp. orale","Exp. écrite","EDHC","AEC","Math","EPS"];
const cmCols=["Lecture / Poésie / Écriture","Vocabulaire","Orthographe","Grammaire","Conjugaison","Expression orale / écrite","Math","Sciences","H.-G.","EDHC / AEC","EPS"];
let rows=[],records=[],editingId=null;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const load=()=>{try{records=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){records=[]}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(records));status("Répartition enregistrée sur cet appareil.")}catch(e){status("Enregistrement impossible : espace de stockage insuffisant.",true)}};
const status=(s,bad=false)=>{const n=$("rm-status");if(n){n.textContent=s;n.style.color=bad?"#b91c1c":"#166534"}};
const isCPClass=value=>String(value||"").startsWith("CP");
const cols=()=> isCPClass($("rm-class").value)?cpCols:cmCols;
const weeks=()=>rows.length;
function blankRows(){return Array.from({length:4},(_,i)=>({week:"Semaine "+(i+1),dates:"",cells:Array(cols().length).fill("")}))}
function addWeek(){if(rows.length>=5){status("Une répartition peut contenir au maximum 5 semaines.",true);return}rows.push({week:"Semaine "+(rows.length+1),dates:"",cells:Array(cols().length).fill("")});renderGrid()}
function removeWeek(){if(rows.length<=3){status("Une répartition doit contenir au moins 3 semaines.",true);return}rows.pop();renderGrid()}
function renderGrid(){
 const c=cols(),isCP=isCPClass($("rm-class").value);
 const effectifField=$("rm-effectif").closest("div");if(effectifField)effectifField.style.display=isCP?"":"none";
 let html='<table class="rm-table"><thead><tr><th class="rm-week">Semaine</th>'+c.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>';
 rows.forEach((r,i)=>{html+='<tr><td><input class="rm-weekname" data-row="'+i+'" data-key="week" value="'+esc(r.week)+'"><input class="rm-date" data-row="'+i+'" data-key="dates" placeholder="Dates de la semaine" value="'+esc(r.dates)+'"></td>'+c.map((_,j)=>'<td><textarea data-row="'+i+'" data-col="'+j+'" aria-label="'+esc(c[j])+' semaine '+(i+1)+'">'+esc(r.cells[j]||"")+'</textarea></td>').join("")+'</tr>'});
 html+='</tbody></table>';
 $("rm-grid").innerHTML=html;
 $("rm-grid").querySelectorAll("input,textarea").forEach(el=>el.addEventListener("input",()=>{const i=+el.dataset.row;if(el.dataset.col!==undefined)rows[i].cells[+el.dataset.col]=el.value;else rows[i][el.dataset.key]=el.value;}));
 $("rm-model-label").textContent=isCP?"Modèle CP — bleu":"Modèle CM — violet";
}
function getData(){return {id:editingId||("rm-"+Date.now()),model:$("rm-class").value,school:$("rm-school").value,iep:$("rm-iep").value,dren:$("rm-dren").value,year:$("rm-year").value,month:$("rm-month").value,effectif:$("rm-effectif").value,rows:JSON.parse(JSON.stringify(rows)),updated:new Date().toISOString()}}
function newDoc(){editingId=null;$("rm-class").value="CP1";$("rm-school").value="EPP 2 DE ZÉGATA";$("rm-iep").value="";$("rm-dren").value="";$("rm-year").value="2026-2027";$("rm-month").value="Janvier";$("rm-effectif").value="";rows=blankRows();renderGrid();$("rm-title").textContent="Nouvelle répartition";}
function collect(){return getData()}
function previewHTML(d){
 const cp=isCPClass(d.model),c=cp?cpCols:cmCols;
 return '<div class="rm-print '+(cp?"rm-blue":"rm-purple")+'"><h1>RÉPARTITION MENSUELLE '+(cp?"DE "+esc(d.month).toUpperCase():"")+'</h1><div class="rm-meta">'+(cp?'<span>DREN : '+esc(d.dren)+'</span>':'')+'<span>IEP : '+esc(d.iep)+'</span><span>ÉCOLE : '+esc(d.school)+'</span><span>Classe : '+esc(d.model)+'</span><span>Mois : '+esc(d.month)+'</span><span>Année scolaire : '+esc(d.year)+'</span>'+(cp?'<span>Effectif : '+esc(d.effectif)+'</span>':'')+'</div><table><thead><tr><th>SEMAINE</th>'+c.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+d.rows.map(r=>'<tr><td><b>'+esc(r.week)+'</b><br>'+esc(r.dates)+'</td>'+c.map((_,j)=>'<td>'+esc(r.cells[j]||"").replace(/\n/g,"<br>")+'</td>').join("")+'</tr>').join("")+'</tbody></table><div class="rm-sign"><b>La maîtresse / Le maître</b><b>Le directeur / La directrice</b></div></div>';
}
function preview(){const d=collect();$("rm-preview").innerHTML=previewHTML(d);$("rm-preview").scrollIntoView({behavior:"smooth",block:"start"})}
function printPDF(){
 const d=collect(),html=previewHTML(d);
 const w=window.open("","_blank");
 if(!w){status("Autorisez les fenêtres contextuelles pour ouvrir l'impression PDF.",true);return}
 w.document.open();
 w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Répartition mensuelle</title><style>@page{size:A4 landscape;margin:7mm}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#111;font-family:Arial,sans-serif}.rm-print{width:100%;margin:0;padding:5mm;background:#fff;border:5px solid #1244bc;break-inside:avoid;page-break-inside:avoid}.rm-print.rm-purple{border-color:#8422c8}.rm-print h1{text-align:center;font-size:18pt;margin:0 0 5mm;padding:3mm;background:#1648c8;color:#fff}.rm-print.rm-purple h1{background:#8422c8}.rm-meta{display:flex;justify-content:space-around;flex-wrap:wrap;gap:2mm;border:1px solid #777;padding:2mm;font-weight:bold;font-size:9pt}.rm-print table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:3mm}.rm-print th,.rm-print td{border:1px solid #234;padding:2mm;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere;font-size:8pt}.rm-print th{background:#b9dcff;color:#102d68}.rm-purple th{background:#ead4fa;color:#5b168a}.rm-sign{display:flex;justify-content:space-around;padding:6mm 0 2mm;font-size:10pt}@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>'+html+'</body></html>');
 w.document.close();
 w.onload=()=>{w.focus();setTimeout(()=>w.print(),250)};
 status("Fenêtre d'impression PDF ouverte.");
}
function saveDoc(){const d=collect();const i=records.findIndex(x=>x.id===d.id);if(i>=0)records[i]=d;else records.unshift(d);editingId=d.id;save();listRecords()}
function deleteRecord(id){
 const d=records.find(x=>String(x.id)===String(id));
 if(!d)return;
 if(!window.confirm("Supprimer définitivement la répartition "+d.model+" — "+d.month+" "+d.year+" ?"))return;
 records=records.filter(x=>String(x.id)!==String(id));
 if(String(editingId)===String(id)){editingId=null;newDoc()}
 save();listRecords();status("Répartition supprimée.");
}
function deleteAllRecords(){
 if(!records.length){status("Aucune répartition à supprimer.");return}
 if(!window.confirm("Supprimer définitivement TOUTES les répartitions enregistrées sur cet appareil ? Cette action est irréversible."))return;
 records=[];editingId=null;localStorage.removeItem(KEY);newDoc();listRecords();status("Toutes les répartitions ont été supprimées.");
}
function listRecords(){
 $("rm-saved").innerHTML=records.length?records.map(r=>'<div class="rm-saved-row"><span><b>'+esc(r.model)+' — '+esc(r.month)+' '+esc(r.year)+'</b><small>'+esc(r.school)+'</small></span><span><button type="button" data-open="'+esc(r.id)+'" class="btn btn-out">Ouvrir</button> <button type="button" data-copy="'+esc(r.id)+'" class="btn btn-out">Dupliquer</button> <button type="button" data-delete="'+esc(r.id)+'" class="btn btn-out">Supprimer</button></span></div>').join(""):'<p>Aucune répartition enregistrée.</p>';
 $("rm-saved").onclick=e=>{
  const b=e.target.closest("button[data-open],button[data-copy],button[data-delete]");
  if(!b)return;
  e.preventDefault();
  if(b.dataset.delete){deleteRecord(b.dataset.delete);return}
  const id=b.dataset.open||b.dataset.copy;
  openRecord(id,!!b.dataset.copy);
 };
}
function openRecord(id,copy){
 const d=records.find(x=>String(x.id)===String(id));
 if(!d){status("Cette répartition est introuvable dans le stockage local. Enregistre-la à nouveau.",true);return}
 editingId=copy?null:d.id;
 $("rm-class").value=d.model;
 $("rm-school").value=d.school||"";
 $("rm-iep").value=d.iep||"";
 $("rm-dren").value=d.dren||"";
 $("rm-year").value=d.year||"";
 $("rm-month").value=d.month||"";
 $("rm-effectif").value=d.effectif||"";
 rows=JSON.parse(JSON.stringify(d.rows||blankRows()));
 renderGrid();
 $("rm-title").textContent=copy?"Copie à modifier":"Modification d'une répartition";
 status(copy?"Copie ouverte : modifiez-la puis cliquez sur Enregistrer.":"Répartition ouverte : vous pouvez la modifier.");
}
function exportWord(){
 const d=collect(),cp=isCPClass(d.model),c=cp?cpCols:cmCols;
 if(!window.docx){status("Le module Word n'est pas disponible. Vérifie la connexion puis réessaie.",true);return}
 const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,AlignmentType,HeadingLevel}=window.docx;
 const pageWidth=16838, margin=360, usable=pageWidth-margin*2;
 const firstWidth=cp?1450:1250;
 const otherWidth=Math.floor((usable-firstWidth)/c.length);
 const widths=[firstWidth,...c.map(()=>otherWidth)];
 const cell=(txt,index,header=false)=>{
  const content=String(txt||"");
  return new TableCell({
   width:{size:widths[index],type:WidthType.DXA},
   margins:{top:65,bottom:65,left:55,right:55},
   children:[new Paragraph({
    alignment:header?AlignmentType.CENTER:AlignmentType.LEFT,
    spacing:{before:0,after:0},
    children:[new TextRun({text:content,bold:header,size:header?(cp?15:13):14})]
   })]
  });
 };
 const head=new TableRow({tableHeader:true,children:[cell("SEMAINE",0,true),...c.map((x,i)=>cell(x,i+1,true))]});
 const body=d.rows.map(r=>new TableRow({cantSplit:true,children:[cell(r.week+"\\n"+r.dates,0),...c.map((_,j)=>cell(r.cells[j]||"",j+1))]}));
 const meta1=(cp?"DREN : "+d.dren+"     ":"")+"IEP : "+d.iep+"     ÉCOLE : "+d.school;
 const meta2="CLASSE : "+d.model+"     MOIS : "+d.month+"     ANNÉE : "+d.year+(cp?"     EFFECTIF : "+d.effectif:"");
 const doc=new Document({sections:[{
  properties:{page:{size:{orientation:"landscape",width:pageWidth,height:11906},margin:{top:420,bottom:420,left:margin,right:margin}}},
  children:[
   new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:100},heading:HeadingLevel.HEADING_1,children:[new TextRun({text:"RÉPARTITION MENSUELLE — "+d.month.toUpperCase(),bold:true,color:cp?"003FBD":"7020B8",size:27})]}),
   new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:55},children:[new TextRun({text:meta1,bold:true,size:16})]}),
   new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:140},children:[new TextRun({text:meta2,bold:true,size:16})]}),
   new Table({width:{size:usable,type:WidthType.DXA},columnWidths:widths,rows:[head,...body]}),
   new Paragraph({spacing:{before:280,after:0},alignment:AlignmentType.CENTER,children:[new TextRun({text:"La maîtresse / Le maître                         Le directeur / La directrice",bold:true,size:18})]})
  ]
 }]});
 Packer.toBlob(doc).then(blob=>{
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="Repartition_"+d.model+"_"+d.month+"_"+d.year+".docx";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }).catch(()=>status("Impossible de générer le document Word. Réessaie.",true));
}
function init(){
 const docs=$("docs");if(!docs||$("rm-module"))return;
 const card=document.createElement("div");card.className="card";card.id="rm-module";
 card.innerHTML='<h2>Répartition mensuelle — CP1 et CM1</h2><p>Crée une répartition, saisis les contenus dans le tableau, puis vérifie l’aperçu avant export.</p><div class="grid"><div><label>Modèle / Classe</label><select id="rm-class"><option value="CP1">CP1 — modèle bleu</option><option value="CP2">CP2 — modèle bleu</option><option value="CE1">CE1 — modèle CM violet</option><option value="CE2">CE2 — modèle CM violet</option><option value="CM1">CM1 — modèle violet</option><option value="CM2">CM2 — modèle violet</option></select></div><div><label>Mois</label><select id="rm-month">'+["Janvier","Février","Mars","Avril","Mai","Juin","Septembre","Octobre","Novembre","Décembre"].map(x=>'<option>'+x+'</option>').join("")+'</select></div><div><label>Année scolaire</label><input id="rm-year" value="2026-2027"></div><div><label>DREN</label><input id="rm-dren" placeholder="DREN"></div><div><label>IEP</label><input id="rm-iep" placeholder="IEPP"></div><div><label>École</label><input id="rm-school" value="EPP 2 DE ZÉGATA"></div><div><label>Effectif (CP)</label><input id="rm-effectif" placeholder="Effectif de la classe"></div></div><div class="bar"><button id="rm-new" class="btn btn-out" type="button">Nouvelle fiche</button><button id="rm-save" class="btn" type="button">Enregistrer</button><button id="rm-preview-btn" class="btn btn-out" type="button">Aperçu</button><button id="rm-pdf" class="btn btn-print" type="button">PDF / Imprimer</button><button id="rm-word" class="btn btn-out" type="button">Word (.docx)</button></div><div id="rm-status" role="status"></div><h3 id="rm-title">Nouvelle répartition</h3><div id="rm-model-label"></div><div class="bar"><button id="rm-add-week" class="btn btn-out" type="button">Ajouter une semaine</button><button id="rm-remove-week" class="btn btn-out" type="button">Retirer la dernière semaine</button></div><div class="tw" id="rm-grid"></div><div id="rm-preview"></div><h3>Mes répartitions enregistrées</h3><div class="bar"><button id="rm-delete-all" class="btn btn-out" type="button">Tout effacer</button></div><div id="rm-saved"></div><p class="no">Les fiches sont actuellement sauvegardées dans le stockage local de cet appareil. Elles ne sont pas encore synchronisées entre plusieurs appareils.</p>';
 const old=$("dv");old.parentNode.insertBefore(card,old.nextSibling);
 const style=document.createElement("style");style.textContent=`
#rm-module .rm-table{border-collapse:collapse;min-width:980px;table-layout:fixed;font-size:11px}#rm-module .rm-table th,#rm-module .rm-table td{border:1px solid #777;padding:3px;text-align:center}#rm-module .rm-table th{background:#cfe4ff;color:#102d68}#rm-module .rm-table textarea{width:100%;min-height:90px;resize:vertical;border:0;background:transparent;font:inherit;font-size:11px;padding:3px}#rm-module .rm-table input{width:100%;font-size:10px;border:0;border-bottom:1px dotted #777;border-radius:0;padding:3px}#rm-module .rm-week{min-width:130px}#rm-module .rm-saved-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border-bottom:1px solid #ddd}#rm-module .rm-saved-row small{display:block;color:#666}#rm-module .rm-print{background:white;color:#111;padding:10px;margin:14px auto;border:6px solid #1244bc;max-width:1100px;font-family:Arial,sans-serif}#rm-module .rm-print.rm-purple{border-color:#8422c8}#rm-module .rm-print h1{text-align:center;font-size:22px;background:#1648c8;color:white;padding:12px}#rm-module .rm-print.rm-purple h1{background:#8422c8}#rm-module .rm-meta{display:flex;justify-content:space-around;flex-wrap:wrap;border:1px solid #777;padding:7px;font-weight:bold}#rm-module .rm-print table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:8px}#rm-module .rm-print th,#rm-module .rm-print td{border:1px solid #234;padding:5px;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px}#rm-module .rm-print th{background:#b9dcff;color:#102d68}#rm-module .rm-purple th{background:#ead4fa;color:#5b168a}#rm-module .rm-sign{display:flex;justify-content:space-around;padding:20px 0;font-size:14px}#rm-module .rm-preview{overflow:auto}.rm-printing #rm-module>*:not(#rm-preview){display:none!important}.rm-printing #rm-preview{display:block!important}.rm-printing #rm-preview .rm-print{max-width:none;border-width:6px}@media print{@page{size:A4 landscape;margin:7mm}body.rm-printing *{visibility:hidden!important}body.rm-printing #rm-preview,body.rm-printing #rm-preview *{visibility:visible!important}body.rm-printing #rm-preview{position:absolute;left:0;top:0;width:100%}body.rm-printing #rm-module .rm-print{margin:0;padding:5px;break-inside:avoid}body.rm-printing #rm-module .rm-print td,body.rm-printing #rm-module .rm-print th{font-size:8px;padding:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
 document.head.appendChild(style);
 $("rm-class").onchange=()=>{rows=blankRows();renderGrid()};$("rm-add-week").onclick=addWeek;$("rm-remove-week").onclick=removeWeek;$("rm-new").onclick=newDoc;$("rm-save").onclick=saveDoc;$("rm-preview-btn").onclick=preview;$("rm-pdf").onclick=printPDF;$("rm-word").onclick=exportWord;$("rm-delete-all").onclick=deleteAllRecords;
 load();newDoc();listRecords();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();