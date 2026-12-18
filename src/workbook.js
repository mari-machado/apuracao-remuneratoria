import { strToU8, zipSync } from 'fflate';

const escapeXml=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const cell=(value,style=0)=>({value,style});
const columnName=number=>{
 let name='';
 while(number){number--;name=String.fromCharCode(65+number%26)+name;number=Math.floor(number/26);}
 return name;
};
const displayDate=value=>{
 const [year,month,day]=value.split('-');
 return `${day}/${month}/${year}`;
};

const worksheetXml=({rows,widths,merges=[],freezeRows=0,autoFilter=''})=>{
 const maxColumns=Math.max(1,...rows.map(row=>row.length));
 const lastCell=`${columnName(maxColumns)}${rows.length}`;
 const columns=widths.map((width,index)=>`<col min="${index+1}" max="${index+1}" width="${width}" customWidth="1"/>`).join('');
 const sheetRows=rows.map((row,rowIndex)=>{
  const cells=row.map((entry,columnIndex)=>{
   const current=entry&&typeof entry==='object'&&Object.prototype.hasOwnProperty.call(entry,'value')?entry:cell(entry);
   const reference=`${columnName(columnIndex+1)}${rowIndex+1}`;
   const style=current.style?` s="${current.style}"`:'';
   if(current.value===null||current.value===undefined||current.value==='')return `<c r="${reference}"${style}/>`;
   if(typeof current.value==='number')return `<c r="${reference}"${style}><v>${Number.isFinite(current.value)?current.value:0}</v></c>`;
   return `<c r="${reference}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(current.value)}</t></is></c>`;
  }).join('');
  const height=rowIndex===0?30:rowIndex===1?22:undefined;
  return `<row r="${rowIndex+1}"${height?` ht="${height}" customHeight="1"`:''}>${cells}</row>`;
 }).join('');
 const freeze=freezeRows?`<pane ySplit="${freezeRows}" topLeftCell="A${freezeRows+1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${freezeRows+1}" sqref="A${freezeRows+1}"/>`:'<selection activeCell="A1" sqref="A1"/>';
 const autoFilterXml=autoFilter?`<autoFilter ref="${autoFilter}"/>`:'';
 const mergeXml=merges.length?`<mergeCells count="${merges.length}">${merges.map(ref=>`<mergeCell ref="${ref}"/>`).join('')}</mergeCells>`:'';
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${lastCell}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0">${freeze}</sheetView></sheetViews><cols>${columns}</cols><sheetData>${sheetRows}</sheetData>${autoFilterXml}${mergeXml}<pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/></worksheet>`;
};

const stylesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00"/></numFmts>
<fonts count="4"><font><sz val="10"/><name val="Aptos"/></font><font><b/><sz val="10"/><name val="Aptos"/><color rgb="FF4C337E"/></font><font><b/><sz val="16"/><name val="Aptos Display"/><color rgb="FFFFFFFF"/></font><font><b/><sz val="10"/><name val="Aptos"/><color rgb="FFFFFFFF"/></font></fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF35244B"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0E8FA"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF7653C7"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE6DEEE"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="15">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="4" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0"/>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0"/>
<xf numFmtId="164" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0"/>
<xf numFmtId="164" fontId="3" fillId="2" borderId="1" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
<dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>`;

const addBlankCells=(values,style)=>values.map(value=>cell(value,style));
const headingRow=(title,columnCount)=>[cell(title,1),...Array.from({length:columnCount-1},()=>cell('',1))];
const sectionRow=(title,columnCount)=>[cell(title,2),...Array.from({length:columnCount-1},()=>cell('',2))];
const tableHeader=labels=>labels.map(label=>cell(label,3));
const dataRow=(values,index,moneyColumns=[])=>values.map((value,column)=>cell(value,moneyColumns.includes(column)?(index%2?14:8):(index%2?5:4)));
const subtotalRow=(values,moneyColumns=[])=>values.map((value,column)=>cell(value,moneyColumns.includes(column)?10:9));
const totalRow=(values,moneyColumns=[])=>values.map((value,column)=>cell(value,moneyColumns.includes(column)?12:11));
const metadataRow=(leftLabel,leftValue,rightLabel,rightValue)=>[
 cell(leftLabel,6),cell(leftValue,7),cell('',7),cell('',7),
 cell(rightLabel,6),cell(rightValue,typeof rightValue==='number'?8:7),cell('',7),cell('',7),cell('',7)
];

export function buildWorkbook({server,registration,respondsFor,respondsForRegistration,origin,acting,originValue,actingValue,monthlyDifference,details,payrollTotals,competencyTotals,totalDays,total},generatedAt=new Date()){
 const generatedLabel=generatedAt.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'medium'});
 const detailHeader=['Período','FOPAG','Dias','Cargo respondido','Valor mensal do cargo (R$)','Valor proporcional do cargo (R$)','Cargo de origem','Valor mensal recebido (R$)','Valor proporcional recebido (R$)','Diferença a receber (R$)'];
 const detailRows=details.map((item,index)=>dataRow([
  item.start===item.end?displayDate(item.start):`${displayDate(item.start)} a ${displayDate(item.end)}`,
  item.sheet,item.days,acting,actingValue,actingValue*item.days/30,origin,originValue,originValue*item.days/30,monthlyDifference*item.days/30
 ],index,[4,5,7,8,9]));
 const mainRows=[
  headingRow(`DEMONSTRATIVO DE DIFERENÇA REMUNERATÓRIA - ${server.toLocaleUpperCase('pt-BR')}`,10),
  [cell('Gerado em',6),cell(generatedLabel,13),...Array.from({length:8},()=>cell('',7))],
  metadataRow('Servidor(a)',server,'Matrícula',registration),
  metadataRow('Responde por',respondsFor,'Matrícula',respondsForRegistration),
  metadataRow('Cargo de origem',origin,'Valor mensal (R$)',originValue),
  metadataRow('Cargo respondido',acting,'Valor mensal (R$)',actingValue),
  addBlankCells(Array(10).fill(''),0),
  sectionRow('DETALHAMENTO DOS PERÍODOS',10),
  tableHeader(detailHeader),
  ...detailRows,
  addBlankCells(Array(10).fill(''),0),
  sectionRow('SUBTOTAIS POR FOPAG',7),
  tableHeader(['FOPAG','Dias no período','Cargo respondido mensal (R$)','Cargo respondido proporcional (R$)','Cargo de origem mensal (R$)','Cargo de origem proporcional (R$)','Diferença a receber (R$)']),
  ...payrollTotals.map((item,index)=>dataRow([item.label,item.days,actingValue,actingValue*item.days/30,originValue,originValue*item.days/30,monthlyDifference*item.days/30],index,[2,3,4,5,6])),
  totalRow(['TOTAL GERAL',totalDays,'',actingValue*totalDays/30,'',originValue*totalDays/30,total],[3,5,6])
 ];
 const competenceRows=[
  headingRow('RESUMO POR COMPETÊNCIA',7),
  [cell('Gerado em',6),cell(generatedLabel,13),...Array.from({length:5},()=>cell('',7))],
  addBlankCells(Array(7).fill(''),0),
  tableHeader(['Competência','Dias no período','Cargo respondido mensal (R$)','Cargo respondido proporcional (R$)','Cargo de origem mensal (R$)','Cargo de origem proporcional (R$)','Diferença a receber (R$)']),
  ...competencyTotals.map((item,index)=>dataRow([item.label,item.days,actingValue,actingValue*item.days/30,originValue,originValue*item.days/30,monthlyDifference*item.days/30],index,[2,3,4,5,6])),
  totalRow(['TOTAL GERAL',totalDays,'',actingValue*totalDays/30,'',originValue*totalDays/30,total],[3,5,6])
 ];
 const payrollRows=[
  headingRow('RESUMO POR FOPAG',7),
  [cell('Gerado em',6),cell(generatedLabel,13),...Array.from({length:5},()=>cell('',7))],
  addBlankCells(Array(7).fill(''),0),
  tableHeader(['FOPAG','Dias no período','Cargo respondido mensal (R$)','Cargo respondido proporcional (R$)','Cargo de origem mensal (R$)','Cargo de origem proporcional (R$)','Diferença a receber (R$)']),
  ...payrollTotals.map((item,index)=>dataRow([item.label,item.days,actingValue,actingValue*item.days/30,originValue,originValue*item.days/30,monthlyDifference*item.days/30],index,[2,3,4,5,6])),
  totalRow(['TOTAL GERAL',totalDays,'',actingValue*totalDays/30,'',originValue*totalDays/30,total],[3,5,6])
 ];
 const sheets=[
  {name:'Demonstrativo',rows:mainRows,widths:[19,16,12,22,18,23,22,18,23,20],merges:['A1:J1','B2:J2','B3:D3','F3:J3','B4:D4','F4:J4','A8:J8'],freezeRows:9,autoFilter:`A9:J${9+detailRows.length}`},
  {name:'Por competência',rows:competenceRows,widths:[22,16,25,30,25,30,24],merges:['A1:G1','B2:G2'],freezeRows:4},
  {name:'Por FOPAG',rows:payrollRows,widths:[22,16,25,30,25,30,24],merges:['A1:G1','B2:G2'],freezeRows:4}
 ];
 const contentTypes=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,index)=>`<Override PartName="/xl/worksheets/sheet${index+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`;
 const workbook=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${sheets.map((sheet,index)=>`<sheet name="${escapeXml(sheet.name)}" sheetId="${index+1}" r:id="rId${index+1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`;
 const workbookRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,index)=>`<Relationship Id="rId${index+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
 const files={
  '[Content_Types].xml':contentTypes,
  '_rels/.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml':workbook,
  'xl/_rels/workbook.xml.rels':workbookRels,
  'xl/styles.xml':stylesXml,
  ...Object.fromEntries(sheets.map((sheet,index)=>[`xl/worksheets/sheet${index+1}.xml`,worksheetXml(sheet)]))
 };
 const archive=zipSync(Object.fromEntries(Object.entries(files).map(([path,content])=>[path,strToU8(content)])),{level:6});
 return archive;
}
