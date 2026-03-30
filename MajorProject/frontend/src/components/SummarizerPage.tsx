import { useState, useEffect } from "react";
import { askAI } from "@/lib/gemini";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Sparkles,
  Copy,
  Download,
  RefreshCw,
  Upload,
  MessageCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";

import Tesseract from "tesseract.js";

GlobalWorkerOptions.workerSrc = pdfWorker;

export const SummarizerPage = () => {

const { toast } = useToast();

const [text,setText] = useState("");
const [tool,setTool] = useState("summary");
const [difficulty,setDifficulty] = useState("student");
const [loading,setLoading] = useState(false);

const [output,setOutput] = useState("");

const [quizData,setQuizData] = useState<any[]>([]);
const [selectedAnswers,setSelectedAnswers] = useState<any>({});
const [results,setResults] = useState<any>({});

const [flashcards,setFlashcards] = useState<any[]>([]);
const [flipped,setFlipped] = useState<number | null>(null);

/* ---------- LOAD SAVED DATA ---------- */

useEffect(()=>{

const savedNotes = localStorage.getItem("study_notes");
const savedOutput = localStorage.getItem("last_ai_output");

if(savedNotes){
setText(savedNotes);
}

if(savedOutput){
setOutput(savedOutput);
}

},[])

/* ---------- CLEAN JSON ---------- */

const cleanJSON=(result:string)=>{
return result.replace(/```json/g,"").replace(/```/g,"").trim()
}

/* ---------- SAVE CONTEXT FOR TUTOR ---------- */

const saveTutorContext=(notes:string,aiOutput:string)=>{

const context=`

STUDY NOTES:
${notes}

AI GENERATED OUTPUT:
${aiOutput}

`

localStorage.setItem("tutor_context",context)

}

/* ---------- FILE HANDLER ---------- */

const handleFile=async(file:File)=>{

try{

if(file.type==="text/plain"){

const content=await file.text()

setText(content)

localStorage.setItem("study_notes",content)

toast({
title:"TXT Uploaded",
description:file.name
})

}

else if(file.type==="application/pdf"){

const reader=new FileReader()

reader.onload=async()=>{

try{

const typedArray=new Uint8Array(reader.result as ArrayBuffer)

const pdf=await getDocument({data:typedArray}).promise

let extracted=""

for(let i=1;i<=Math.min(pdf.numPages,5);i++){

const page=await pdf.getPage(i)

const content=await page.getTextContent()

const strings=content.items.map((item:any)=>item.str)

extracted+=strings.join(" ")+"\n\n"

}

if(extracted.trim().length>100){

setText(extracted)

localStorage.setItem("study_notes",extracted)

toast({
title:"PDF Loaded",
description:"Text extracted"
})

return

}

toast({
title:"Running OCR",
description:"Scanning PDF..."
})

const page=await pdf.getPage(1)

const viewport=page.getViewport({scale:2})

const canvas=document.createElement("canvas")

const context=canvas.getContext("2d")

canvas.width=viewport.width
canvas.height=viewport.height

await page.render({
canvasContext:context!,
viewport,
canvas
}).promise

const image=canvas.toDataURL("image/png")

const {data}=await Tesseract.recognize(image,"eng")

setText(data.text)

localStorage.setItem("study_notes",data.text)

toast({
title:"OCR Complete",
description:"Text extracted from scanned PDF"
})

}catch(err){

console.error(err)

toast({
title:"PDF extraction failed",
variant:"destructive"
})

}

}

reader.readAsArrayBuffer(file)

}

}catch{

toast({
title:"File read failed",
variant:"destructive"
})

}

}

const handleDrop=(e:any)=>{
e.preventDefault()
const file=e.dataTransfer.files[0]
if(file)handleFile(file)
}

const handleFileInput=(e:any)=>{
const file=e.target.files[0]
if(file)handleFile(file)
}

/* ---------- AI GENERATION ---------- */

const generateAI=async()=>{

if(!text.trim()){

toast({
title:"Error",
description:"Enter text first",
variant:"destructive"
})

return

}

setLoading(true)

const safeText=text.substring(0,8000)

let prompt=""

if(tool==="summary"){
prompt=`Summarize this for a ${difficulty}. Use bullet points.

${safeText}`
}

if(tool==="explain"){
prompt=`Explain this topic clearly for a ${difficulty}.

${safeText}`
}

if(tool==="studyplan"){
prompt=`Create a 7 day study plan.

Topic:
${safeText}`
}

if(tool==="quiz"){

prompt=`Generate 5 MCQ quiz questions.

Return ONLY JSON.

[
{
"question":"...",
"options":["A","B","C","D"],
"answer":"correct option",
"explanation":"..."
}
]

Topic:
${safeText}`

}

if(tool==="flashcards"){

prompt=`Generate flashcards.

Return JSON.

[
{"question":"...","answer":"..."}
]

Topic:
${safeText}`

}

try{

const result=await askAI(prompt)

if(tool==="quiz"){

const parsed=JSON.parse(cleanJSON(result))

setQuizData(parsed)
setFlashcards([])
setOutput("")

}

else if(tool==="flashcards"){

const parsed=JSON.parse(cleanJSON(result))

setFlashcards(parsed)
setQuizData([])
setOutput("")

}

else{

setOutput(result)

localStorage.setItem("last_ai_output",result)

saveTutorContext(text,result)

setQuizData([])
setFlashcards([])

}

document.getElementById("ai-output")?.scrollIntoView({
behavior:"smooth"
})

toast({
title:"AI Response Ready",
description:"Generated successfully"
})

}catch{

toast({
title:"AI generation failed",
variant:"destructive"
})

}

setLoading(false)

}

/* ---------- COPY / DOWNLOAD ---------- */

const copyText=()=>{
navigator.clipboard.writeText(output)
toast({title:"Copied"})
}

const downloadText=()=>{

const blob=new Blob([output],{type:"text/plain"})
const url=URL.createObjectURL(blob)

const a=document.createElement("a")

a.href=url
a.download="study-output.txt"
a.click()

}

/* ---------- UI ---------- */

return(

<div className="min-h-screen bg-background">

<header className="border-b bg-card/50">

<div className="container mx-auto px-4 py-4 flex justify-between">

<div className="flex items-center gap-2">

<Brain className="h-8 w-8 text-primary"/>

<h1 className="text-2xl font-bold">StudyAI</h1>

</div>

<Button variant="outline" asChild>

<Link to="/dashboard">Dashboard</Link>

</Button>

</div>

</header>

<div className="container mx-auto px-4 py-8 space-y-6 max-w-5xl">

<Card>

<CardHeader>
<CardTitle>Upload or Enter Notes</CardTitle>
</CardHeader>

<CardContent className="space-y-4">

<div
onDragOver={(e)=>e.preventDefault()}
onDrop={handleDrop}
className="border-2 border-dashed rounded-xl p-6 text-center hover:bg-muted/40"
>

<Upload className="mx-auto mb-2 h-8 w-8 text-muted-foreground"/>

<p className="text-sm text-muted-foreground">
Drag & Drop PDF / TXT
</p>

<input
type="file"
accept=".pdf,.txt"
onChange={handleFileInput}
/>

</div>

<Textarea
placeholder="Or paste notes..."
value={text}
onChange={(e)=>{
setText(e.target.value)
localStorage.setItem("study_notes",e.target.value)
}}
className="min-h-[200px]"
/>

<div className="flex flex-wrap gap-2">

<Button variant={tool==="summary"?"default":"outline"} onClick={()=>setTool("summary")}>Summarize</Button>

<Button variant={tool==="explain"?"default":"outline"} onClick={()=>setTool("explain")}>Explain</Button>

<Button variant={tool==="quiz"?"default":"outline"} onClick={()=>setTool("quiz")}>Quiz</Button>

<Button variant={tool==="flashcards"?"default":"outline"} onClick={()=>setTool("flashcards")}>Flashcards</Button>

<Button variant={tool==="studyplan"?"default":"outline"} onClick={()=>setTool("studyplan")}>Study Plan</Button>

</div>

<div className="flex gap-3 items-center">

<span className="text-sm font-medium">Difficulty</span>

<select
value={difficulty}
onChange={(e)=>setDifficulty(e.target.value)}
className="border rounded px-2 py-1"
>

<option value="school student">School</option>
<option value="college student">College</option>
<option value="beginner">Beginner</option>
<option value="advanced learner">Advanced</option>

</select>

<Badge variant="outline">{text.length} characters</Badge>

</div>

<Button onClick={generateAI} disabled={loading} className="w-full">

{loading ? "Generating..." :

<>
<Sparkles className="mr-2 h-4 w-4"/>
Generate AI Output
</>

}

</Button>

<Button variant="secondary" asChild className="w-full">

<Link to="/tutor">

<MessageCircle className="mr-2 h-4 w-4"/>

Ask AI Tutor About These Notes

</Link>

</Button>

</CardContent>

</Card>

<Card id="ai-output">

<CardHeader className="flex justify-between items-center">

<CardTitle>AI Output</CardTitle>

{output && (

<div className="flex gap-2">

<Button size="sm" onClick={copyText}>
<Copy className="h-4 w-4 mr-1"/>Copy
</Button>

<Button size="sm" onClick={downloadText}>
<Download className="h-4 w-4 mr-1"/>Download
</Button>

<Button size="sm" onClick={generateAI}>
<RefreshCw className="h-4 w-4 mr-1"/>Regenerate
</Button>

</div>

)}

</CardHeader>

<CardContent>

{output && (

<div className="prose max-w-none dark:prose-invert">

<ReactMarkdown remarkPlugins={[remarkGfm]}>
{output}
</ReactMarkdown>

</div>

)}

{/* QUIZ */}

{tool==="quiz" && quizData.length>0 && (

<div className="space-y-6 mt-6">

{quizData.map((q,i)=>(
<div key={i} className="border p-4 rounded-lg">

<p className="font-semibold mb-3">
{i+1}. {q.question}
</p>

<div className="space-y-2">

{q.options.map((opt:any,index:number)=>(
<button
key={index}
className={`block w-full border rounded p-2 ${
selectedAnswers[i]===opt?"bg-primary text-white":"hover:bg-muted"
}`}
onClick={()=>setSelectedAnswers({...selectedAnswers,[i]:opt})}
>
{opt}
</button>
))}

</div>

</div>
))}

</div>

)}

{/* FLASHCARDS */}

{tool==="flashcards" && flashcards.length>0 && (

<div className="grid md:grid-cols-2 gap-4 mt-6">

{flashcards.map((card,i)=>(
<div
key={i}
onClick={()=>setFlipped(flipped===i?null:i)}
className="cursor-pointer rounded-xl p-6 h-40 flex items-center justify-center text-center border"
>

{flipped===i ? card.answer : card.question}

</div>
))}

</div>

)}

</CardContent>

</Card>

</div>

</div>

)

}
