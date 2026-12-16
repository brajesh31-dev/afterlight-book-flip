import test from 'node:test';
import assert from 'node:assert/strict';
import {spreadCount,spreadAt,pagelabel,turnFaces,stripPose,commitsDrag} from '../book-flip/engine.mjs';
test('cover, paired spreads, and back cover',()=>{
 assert.equal(spreadCount(22),12);
 assert.deepEqual(spreadAt(0,22),{left:null,right:0});
 assert.equal(pagelabel(spreadAt(1,22),22),'2–3 / 22');
 assert.equal(pagelabel(spreadAt(10,22),22),'20–21 / 22');
 assert.deepEqual(spreadAt(11,22),{left:21,right:null});
 assert.equal(pagelabel(spreadAt(11,22),22),'22 / 22');
});
test('odd editions and single pages clamp safely',()=>{
 assert.equal(spreadCount(21),11);assert.equal(spreadCount(22,true),22);
 assert.equal(pagelabel(spreadAt(200,22,true),22),'22 / 22');
 assert.equal(pagelabel(spreadAt(11,0),0),'0 / 0');
});
test('moving sheet has the correct page faces in both directions',()=>{
 assert.deepEqual(turnFaces(0,1,1,22),{left:null,right:2,front:0,back:1});
 assert.deepEqual(turnFaces(1,0,-1,22),{left:null,right:2,front:1,back:0});
});
test('curl stays hinged and settles at opposite sides',()=>{
 const first=stripPose(0,360),middle=stripPose(.52,360),end=stripPose(1,360);
 assert.equal(first[0].x,0);assert.equal(first[17].x,340);assert.equal(end[17].x,-340);
 assert.ok(middle[17].z>290);assert.ok(new Set(middle.map(x=>x.theta.toFixed(2))).size>8);
 assert.ok(stripPose(.52,360,-1)[17].x>middle[17].x);
});
test('short drags cancel and deliberate drag velocity turns',()=>{
 assert.equal(commitsDrag(.1,2),false);
 assert.equal(commitsDrag(.2,.6),true);
 assert.equal(commitsDrag(.52,0),true);
});
