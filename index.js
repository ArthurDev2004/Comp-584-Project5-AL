// this will be the module which will import the Motion animate library 
import {animate, press} from "https://cdn.jsdelivr.net/npm/motion@latest/+esm" // a CDN which the import can work on

// animate(".football", {x: [0,500,1000], y:[0, 500, 0], rotate: 360}, {duration: 3,times: [0,0.5,1], rotate: {duration: 1, repeat: 5, repeatType: "mirror"}})

// will trigger the animation whenever the svg football is pressed 
press(".football", async (element) =>{
    const animation = animate(".football", {x: [0,"37.5vw","75vw"], y:[0, -150, 0], rotate: 360}, {duration: 5,times: [0,0.5,1], rotate: {duration: 2, repeat: 2, repeatType: "loop", easing: "linear"}}); // since the animation runs asynchronously and will have the other code precede it, await till its done 


    return async (endEvent) =>{
    }
})

const API_BASE_URL = "https://api.collegefootballdata.com/"; 
const API_KEY = "Raxli3U644Jqblrs8w1XKmMz9ZISCWNcvRAxKvb5D93T49ICa7HnMcMCdSrtbsNd"; 

// will get the team data 
async function getTeamsData(){

    // request headers and data 


    let response = await fetch(`${API_BASE_URL}teams/fbs`, {
        method: "GET",
        headers: {
            "Authorization" : `Bearer ${API_KEY}`
        }
    } ); 

    let teamDataObject = await response.json(); // will wait for the aysnc fetching of the data to happen 
    // returns a list of objects which are team data 


    debugger; 

    return teamDataObject; // async functions always return promises so need to be awaited when it is called 
}


// will populate the select element in the DOM with the data from the JSON object 
async function populateTeamSelect(teamData){

    let teamDropDowns = document.querySelectorAll('.team-drop-down'); 
    let [awayTeam, homeTeam] = [...teamDropDowns]; // will use spread operator to break down the nodelist returned 

    // will populate the content of select element 
    for (let team of teamData){
        
        let awayOption = document.createElement('option'); 
        awayOption.value = team?.school; // will assign the name of the school as the value of the 
        awayOption.innerText = `${team?.school} (${team?.abbreviation})`; 

        let homeOption = awayOption.cloneNode(true); // will create a deep clone of the option element which is being added to each of the dropdown selectors 

        awayTeam.append(awayOption); 
        homeTeam.append(homeOption);

    }

}


populateTeamSelect(await getTeamsData())



