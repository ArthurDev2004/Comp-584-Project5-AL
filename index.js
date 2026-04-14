// this will be the module which will import the Motion animate library 
import {animate, press} from "https://cdn.jsdelivr.net/npm/motion@latest/+esm" // a CDN which the import can work on

// animate(".football", {x: [0,500,1000], y:[0, 500, 0], rotate: 360}, {duration: 3,times: [0,0.5,1], rotate: {duration: 1, repeat: 5, repeatType: "mirror"}})

// will trigger the animation whenever the svg football is pressed 
press(".football", async (element) =>{
    const animation = animate(".football", {x: [0,"37.5vw","75vw"], y:[0, -150, 0], rotate: 360}, {duration: 5,times: [0,0.5,1], rotate: {duration: 2, repeat: 2, repeatType: "loop", easing: "linear"}}); // since the animation runs asynchronously and will have the other code precede it, await till its done 


    return async (endEvent) =>{
    }
})

// will make button for 