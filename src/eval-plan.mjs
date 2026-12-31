import {readFileSync} from 'node:fs';
import {requireThat} from './core.mjs';
export function checkEvalPlan(){
 const g=JSON.parse(readFileSync(new URL('../evals/golden_queries.json',import.meta.url),'utf8')),a=JSON.parse(readFileSync(new URL('../evals/adversarial.json',import.meta.url),'utf8'));
 requireThat(g.tasks.length===30&&new Set(g.tasks.map(x=>x.id)).size===30&&g.tasks.every(x=>x.measured===false&&x.required_oracle),'GOLD_PLAN_INVALID');
 requireThat(a.cases.length>=20&&new Set(a.cases.map(x=>x.id)).size===a.cases.length,'ADVERSARIAL_PLAN_INVALID');
 return {golden_tasks_designed:g.tasks.length,golden_tasks_scored:0,independent_human_oracle:'pending',adversarial_cases:a.cases.length,contract_tests:'run npm test for actual results',accuracy_claim:'none'};
}
