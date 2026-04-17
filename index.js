// this will be the module which will import the Motion animate library 
import {animate, press, hover} from "https://cdn.jsdelivr.net/npm/motion@latest/+esm" // a CDN which the import can work on

// will trigger the animation whenever the svg football is pressed (animations are async and promise compatible)
press(".football", async (element) =>{
    const animation = await animate(".football", {x: [0,"37.5vw","75vw"], y:[0, -150, 0], rotate: 360}, {duration: 5,times: [0,0.5,1], rotate: {duration: 2, repeat: 2, repeatType: "loop", easing: "linear"}}); // since the animation runs asynchronously and will have the other code precede it, await till its done 
    
    // gets the two currently selected teams in the dropdown menus 
    let awayTeam = document.querySelector('#away-team').value; 
    let homeTeam = document.querySelector('#home-team').value; 

    // will create the matchup card between the two teams 
    try {

        if (awayTeam === "" || homeTeam === ""){
            throw new Error("Need to select a team(s)!"); 
        }

        const matchupData = await getTeamMatchupData(awayTeam, homeTeam); 

        await createMatchupCard(matchupData);

    }
    catch(error){
        // will display the error message 
        let errorMessageSection = document.querySelector('.error-message-background');
        errorMessageSection.firstElementChild.textContent = error.message; // used firstElementChild because it returns the first element node and not the text node (can also get text node and comment nodes)

        errorMessageSection.style.display = "flex"; // will show the message

        setTimeout(hideErrorMessage, 5000); // will run after 10 seconds to get rid of the error message
    }


    // awaits the first animation, then this animation will undo the animation so the football is returned to the same starting positon, and resets the values so it can redo the animation over and over again
    animate(".football", {x: ["75vw","37.5vw",0], y:[0, -150,0], rotate: 0}, {duration: 0}); 

}); 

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
        awayOption.dataset.logo = team?.logos[0]; // will save the url to their logo in a data attribute (kind of like state) so it can be used later

        let homeOption = awayOption.cloneNode(true); // will create a deep clone (copy) of the option element which is being added to each of the dropdown selectors 

        awayTeam.append(awayOption); 
        homeTeam.append(homeOption);

    }

}


populateTeamSelect(await getTeamsData()); // will run whenever the js file is downloaded 

// will handle the submit event on the form and will call the api and get the matchup data for the teams
async function handleSubmit(event){

    event.preventDefault(); // will prevent the default form submittion behavior 

    const submitionForm = new FormData(event.target); // gets the data from the form that was submitted 

    const submitionData = Object.fromEntries(submitionForm); // will convert the FormData object/map style behavior to an object 

    // do some validation to see if valid input selections were made or if invalid input selections were made 
    try{
        if (submitionData.awayTeam === "" || submitionData.homeTeam === "")
                throw new Error("Need to select a team(s)!"); 

        const matchupData = await getTeamMatchupData(submitionData.awayTeam, submitionData.homeTeam); 

        await createMatchupCard(matchupData);
    }
    catch(error){
        // will display the error message 
        let errorMessageSection = document.querySelector('.error-message-background');
        errorMessageSection.firstElementChild.textContent = error.message; // used firstElementChild because it returns the first element node and not the text node (can also get text node and comment nodes)

        errorMessageSection.style.display = "flex"; // will show the message

        setTimeout(hideErrorMessage, 5000); // will run after 10 seconds to get rid of the error message

    }
   

}

// will get rid of the displaying error 
async function hideErrorMessage(){
    let errorMessageSection = document.querySelector('.error-message-background');


    errorMessageSection.style.display = "none"; // will show the message
}

// will get the matchup data between the two teams and throw an error if not 
async function getTeamMatchupData(awayTeam, homeTeam){

    // will be variables sent in the query parameters of the API 
    const startingYear = 2025;
    const endingYear = 2026;

    // headers for the api call 
    const requestHeaders = {
        method: "GET",
        headers: {
            "Authorization" : `Bearer ${API_KEY}`
        }
    }

    // sets up all of the query parameters to be sent in the GET request 
    let queryParameters = new URLSearchParams();
    queryParameters.append('team1', awayTeam);
    queryParameters.append('team2', homeTeam);
    queryParameters.append('minYear', startingYear);
    queryParameters.append('maxYear', endingYear); 


    let response = await fetch(`${API_BASE_URL}teams/matchup?${queryParameters}`, requestHeaders)
    let matchupData = await response.json(); 

    // check to see if there are any games in the last year (validation)
    if (matchupData?.games?.length === 0)
        throw new Error(`No matchup between ${awayTeam} and ${homeTeam} in ${startingYear} - ${endingYear}.`); 

    return matchupData; 

}

// will create the matchup card showing the stuff from the matchup 
async function createMatchupCard(matchupData){

    // creates the actual card 
    let matchupCard = document.createElement('div');
    matchupCard.classList.add('matchup-card')

    // add each of the neccesary content to the card 
    let awayTeamName = document.createElement('h3');
    awayTeamName.innerText = `${matchupData?.games[matchupData?.games.length-1]?.awayTeam}`; 

    let homeTeamName = document.createElement('h3');
    homeTeamName.innerText = `${matchupData?.games[matchupData?.games.length-1]?.homeTeam}`; 

    let awayTeamScore = document.createElement('span');
    awayTeamScore.innerText = `${matchupData?.games[matchupData?.games.length-1]?.awayScore}`;

    let homeTeamScore = document.createElement('span');
    homeTeamScore.innerText = `${matchupData?.games[matchupData?.games.length-1]?.homeScore}`;

    // assign the winning team with the css class which will have some visual affects on it 
    if (matchupData?.games[matchupData?.games.length-1]?.winner === matchupData?.games[matchupData?.games.length-1]?.homeTeam)
        homeTeamScore.classList.add('winning-team'); 
    else 
        awayTeamScore.classList.add('winning-team'); 

    let awayTeamAndScore = document.createElement('div');
    awayTeamAndScore.classList.add('team-and-score');

    let homeTeamAndScore = awayTeamAndScore.cloneNode(true); 

    awayTeamAndScore.append(awayTeamName, awayTeamScore); 
    homeTeamAndScore.append(homeTeamName, homeTeamScore); 

    matchupCard.append(awayTeamAndScore);
    matchupCard.append(homeTeamAndScore); 


    let playingVenue = document.createElement('h2');
    playingVenue.innerText = `${matchupData?.games[matchupData?.games.length-1]?.venue}`;

    // add the playing venue to matchup card 
    matchupCard.append(playingVenue); 

    let matchupWeek = document.createElement('h4');
    matchupWeek.innerText = `Week ${matchupData?.games[matchupData?.games.length-1]?.week}`;

    let matchupSeason = document.createElement('h4');
    matchupSeason.innerText = `${matchupData?.games[matchupData?.games.length-1]?.season}`; 

    let seasonAndWeek = document.createElement('div');
    seasonAndWeek.classList.add('season-and-week');

    seasonAndWeek.append(matchupSeason, matchupWeek); 
    
    matchupCard.append(seasonAndWeek); 

    let matchupDate = document.createElement('h5');

    // convert date to a better format 
    let date = new Date(matchupData?.games[matchupData?.games.length-1]?.date); // creates a new date object from the provided ISO string from the API 
    let dateOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }

    matchupDate.innerText = date.toLocaleDateString(undefined, dateOptions); // will use the locale of the machine running it and will use those options

    matchupCard.append(matchupDate);

    document.querySelector('.team-matchup-content').append(matchupCard); // adds it to the flexbox which will have all of the information from different team matchups 

    // reset the dropdown select to its default starting values

}

// will clear out the DOM of the matchup cards which are present currently 
async function clearMatchupCards(event){

    let teamMatchupContent = document.querySelector('.team-matchup-content');

    teamMatchupContent.replaceChildren(); // will get rid of all of the children in the DOM which are the matchup cards 

}


// will be an event listener and handler for whenever the form is submitted with the away and home teams 
document.querySelector('.team-selection-form').addEventListener('submit', handleSubmit)

document.querySelector('#clear-button').addEventListener('click', clearMatchupCards)


// will add a hover animation to the cancel button
hover(document.querySelector('#clear-button'), (element)=>{
    const rotationAnimation = animate(element, {rotate: 360, scale: 2.0}, {ease: ["easeInOut"], duration: 1}); // inital animation on hover

    // returns on the hover ending event and will call the function that is returned 
    return () => {
        animate(element, {rotate: 0, scale: 1.0}); // should scale the element (clear button) back to its standard scale and set rotate value to 0 so it can be rotated again
    }
})


