document.addEventListener('DOMContentLoaded', function(){

let userInputBox = document.getElementById('userInputBox');
let searchButton = document.getElementById('searchButton');

let easyCircle = document.getElementById('easyProgressCircle');
let mediumCircle = document.getElementById('mediumProgressCircle');
let hardCircle = document.getElementById('hardProgressCircle');

let easyLabel = document.getElementById('easyLabel');
let mediumLabel = document.getElementById('mediumLabel');
let hardLabel = document.getElementById('hardLabel');

let statsCard = document.getElementById('statsCard');
let toggleTheme = document.getElementById('toggleTheme');


// DARK MODE
toggleTheme.addEventListener('click', () => {
    document.body.classList.toggle('dark');
});


// VALIDATION
function validateUsername(){
    let username = userInputBox.value.trim();
    if(username === ''){
        alert("Enter username");
        return null;
    }
    return username;
}


// ANIMATION
function animate(circle, label, percent, color){
    let current = 0;

    let interval = setInterval(()=>{
        if(current >= percent){
            clearInterval(interval);
        } else {
            current++;

            circle.style.setProperty('--p', current + "%");
            label.textContent = current + "%";
        }
    }, 10);
}


// API
async function getDetails(){

    let username = validateUsername();
    if(!username) return;

    try{
        searchButton.disabled = true;

        let query = {
            query: `
            query($username: String!) {
                matchedUser(username: $username) {
                    profile {
                        ranking
                        userAvatar
                    }
                    submitStats {
                        acSubmissionNum {
                            difficulty
                            count
                        }
                    }
                }
            }`,
            variables: { username }
        };

        let res = await fetch("https://corsproxy.io/?https://leetcode.com/graphql", {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(query)
        });

        let data = await res.json();

        let user = data.data.matchedUser;

        if(!user){
            alert("User not found");
            return;
        }

        let stats = user.submitStats.acSubmissionNum;

        let easy = (stats[1].count / 800) * 100;
        let medium = (stats[2].count / 1700) * 100;
        let hard = (stats[3].count / 700) * 100;

        animate(easyCircle, easyLabel, easy, "#00ff88");
        animate(mediumCircle, mediumLabel, medium, "#ffb300");
        animate(hardCircle, hardLabel, hard, "#ff3d3d");

        statsCard.innerHTML = `
            <img src="${user.profile.userAvatar}">
            <div>
                <p>Ranking: ${user.profile.ranking}</p>
                <p>Total Solved: ${stats[0].count}</p>
            </div>
        `;

    } catch(err){
        console.log(err);
        alert("Error fetching data");
    } finally{
        searchButton.disabled = false;
    }
}

searchButton.addEventListener('click', getDetails);

userInputBox.addEventListener('keypress', function(e){
    if(e.key === 'Enter'){
        getDetails();
    }
});

});