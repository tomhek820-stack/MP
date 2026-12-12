import {compileProject} from "./compile";
const [input,output]=process.argv.slice(2);
if(!input||!output){process.stderr.write("Usage: npm run director -- <brief.json> <project-output-dir>\\n");process.exit(2);}
compileProject(input,output).then(p=>process.stdout.write(`Director compiled ${p.title}: ${p.scenes.length} executable scene modules, ${p.scenes.reduce((n,s)=>n+Math.round(s.durationSeconds*p.fps),0)} frames → ${output}\\n`)).catch(e=>{process.stderr.write(`Director error: ${e instanceof Error?e.message:String(e)}\\n`);process.exit(1);});
