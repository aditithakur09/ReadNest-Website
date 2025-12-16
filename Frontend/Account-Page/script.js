const user = JSON.parse(localStorage.getItem("user"));

if (user) {
    document.getElementById("fullName").textContent = user.first_name + " " + user.last_name;
    document.getElementById("username").textContent = user.username;
    document.getElementById("email").textContent = user.email;
    document.getElementById("name").textContent = user.first_name;
} else {
    document.getElementById("fullName").textContent = "User not logged in";
}