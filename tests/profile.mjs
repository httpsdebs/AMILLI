import assert from 'node:assert/strict'
import {preferences,rank,petals} from '../src/profile.js'
for(let i=0;i<5;i++){
 const v=preferences([i,i,i,i,i,null,null])
 assert.equal(rank(v)[0].i,i)
 assert.equal(petals(v).match(/<path/g).length,10)
}
assert.deepEqual(rank(preferences([])),[])
assert.throws(()=>rank([Infinity]))
assert.throws(()=>preferences([-1]))
const v=preferences([0,1,1,2,4,null,3])
assert.deepEqual(rank(v),rank(v))
console.log('Cinco perfis, dez pétalas, omissões e entradas inválidas OK')
