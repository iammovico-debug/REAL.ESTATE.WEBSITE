// const container = document.querySelector(".container");
// const registerBtn = document.querySelector(".register-btn");
// const loginBtn = document.querySelector(".login-btn");

// registerBtn.addEventListener("click", () => {
//   container.classList.add("active");
// });

// loginBtn.addEventListener("click", () => {
//   container.classList.remove("active");
// });

// function loginUser() {
//   let username = document.getElementById("loginUsername").value;
//   let password = document.getElementById("loginPassword").value;

//   const savedUsername = localStorage.getItem("username", username);
//   const savedPassword = localStorage.getItem("password", password);
//   const savedEmail = localStorage.getItem("email", email);

//   // CHECK EMPTY INPUTS
//   if (username === "" || password === "") {
//     alert("Please enter login details");
//     return;
//   }

//   // CHECK LOGIN
//   else if (
//     (username === savedUsername || username === savedEmail) &&
//     password === savedPassword
//   ) {
//     alert("Login Successful!");

//     // CLEAR INPUT FIELDS
//     document.getElementById("loginUsername").value = "";
//     document.getElementById("loginPassword").value = "";

//     // REDIRECT
//     window.location.href = "./index.html";
//   } else {
//     alert("Invalid login details");
//   }
// }

// // REGISTER FUNCTION
// function registerUser() {
//   let username = document.getElementById("registerUsername").value;
//   let password = document.getElementById("registerPassword").value;

//   // CHECK EMPTY INPUTS
//   if (username === "" || password === "") {
//     alert("Please fill all fields");
//     return;
//   }

//   // SAVE TO LOCAL STORAGE
//   localStorage.setItem("username", username);
//   localStorage.setItem("password", password);

//   alert("Registration Successful");

//   // CLEAR INPUTS
//   document.getElementById("registerUsername").value = "";
//   document.getElementById("registerPassword").value = "";

//   // REDIRECT
//   window.location.href = "login.html";
// }


const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");

registerBtn.addEventListener("click", () => {
  container.classList.add("active");
});

loginBtn.addEventListener("click", () => {
  container.classList.remove("active");
});

function loginUser() {
  let username = document.getElementById("loginUsername").value;
  let password = document.getElementById("loginPassword").value;

  // GET SAVED DATA
  const savedUsername = localStorage.getItem("username");
  const savedPassword = localStorage.getItem("password");

  // CHECK EMPTY INPUTS
  if (username === "" || password === "") {
    alert("Please enter login details");
    return;
  }

  // CHECK LOGIN
  if (
    username === savedUsername &&
    password === savedPassword
  ) {
    alert("Login Successful!");

    // CLEAR INPUTS
    document.getElementById("loginUsername").value = "";
    document.getElementById("loginPassword").value = "";

    // REDIRECT
    window.location.href = "./index.html";
  } else {
    alert("Invalid login details");
  }
}

// REGISTER FUNCTION
function registerUser() {
  let username = document.getElementById("registerUsername").value;
  let password = document.getElementById("registerPassword").value;

  // CHECK EMPTY INPUTS
  if (username === "" || password === "") {
    alert("Please fill all fields");
    return;
  }

  // SAVE TO LOCAL STORAGE
  localStorage.setItem("username", username);
  localStorage.setItem("password", password);

  alert("Registration Successful");

  // CLEAR INPUTS
  document.getElementById("registerUsername").value = "";
  document.getElementById("registerPassword").value = "";

  // REDIRECT
  window.location.href = "login.html";
}