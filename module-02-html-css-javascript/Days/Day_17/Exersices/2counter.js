"use strict";

function makeCounter() {
  let count = 0; // 
  return function increment() {
    count += 1;
    return count;
  };
}

const counterA = makeCounter();
console.log("counterA():", counterA()); // 1
console.log("counterA():", counterA()); // 2
console.log("counterA():", counterA()); // 3

const counterB = makeCounter();
console.log("counterB():", counterB()); // 1 
console.log("counterA():", counterA()); // 4 

module.exports = { makeCounter };