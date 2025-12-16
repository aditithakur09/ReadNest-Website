document.getElementById("signupForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const userData = {
        email: document.getElementById("email").value.trim(),
        first_name: document.getElementById("first_name").value.trim(),
        last_name: document.getElementById("last_name").value.trim(),
        username: document.getElementById("username").value.trim(),
        password: document.getElementById("password").value.trim()
    };

    try {
        const response = await fetch("https://readnest-production-18a8.up.railway.app/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData)
        });

        const result = await response.json();

        console.log("Signup result:", result);

        // Save user in browser
        if (result.user) {
            localStorage.setItem("user", JSON.stringify(result.user));
        }

        // OLD USER LOGIN
        if (result.success && result.type === "old_user") {
            alert("Welcome again! You are logged in.");
            window.location.href = "/Home Page/index.html";
            return;
        }

        // NEW USER CREATED
        if (result.success && result.type === "new_user") {
            alert("Account created successfully!");
            window.location.href = "/Home Page/index.html";
            return;
        }

        // ERROR
        if (!result.success) {
            alert(result.msg);
        }

    } catch (error) {
        console.log(error);
        alert("Server error, try again later.");
    }
});