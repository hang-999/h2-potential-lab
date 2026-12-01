const {spawnSync}=require('node:child_process');
const python=process.env.MLIP_PYTHON || (process.platform==='win32'?'python':'python3');
const child=spawnSync(python,['tools/model_notebooks.py','--check'],{cwd:require('node:path').resolve(__dirname,'..'),stdio:'inherit'});
if(child.error)throw child.error;
process.exitCode=child.status??1;
