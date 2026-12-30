import {readFileSync as read,writeFileSync as write, mkdirSync,cpSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
write('dist/index.html',read('index.html','utf8').replace('<!--HERO-->',read('hero.html','utf8')))
for(const name of ['img','ardor.css','stu.css'])cpSync(name,'dist/'+name,{recursive:true})
