

async function orderFood(dish) {
    return new promise((resolve)=> {
        console.log(`customer order ${dish}`);
        console.log(`${dish} start cooking ...`);
    })
    setTimeout(() => {
        console.log("foodd is ready");
        resolve(dish)
    })
    
}

