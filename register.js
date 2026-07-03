function showForm()
{
    document.getElementById("home").style.display = "none";
    document.getElementById("registerPage").style.display = "block";
}

const clearErrors = () =>
{
    let errors = document.querySelectorAll(".error");

    errors.forEach(function(item)
    {
        item.innerHTML = "";
    });
};

document.getElementById("myForm")
.addEventListener("submit", function(e)
{
    e.preventDefault();

    clearErrors();

    let valid = true;

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value;
    let dob = document.getElementById("dob").value;
    let course = document.getElementById("course").value;
    let address = document.getElementById("address").value.trim();
    let photo = document.getElementById("photo").files[0];

    let gender =
    document.querySelector('input[name="gender"]:checked');

    let skills =
    document.querySelectorAll('input[name="skill"]:checked');

    if(name === "")
    {
        document.getElementById("errName").innerHTML = "Enter Name";
        valid = false;
    }

    if(email === "")
    {
        document.getElementById("errEmail").innerHTML = "Enter Email";
        valid = false;
    }

    if(password === "")
    {
        document.getElementById("errPassword").innerHTML = "Enter Password";
        valid = false;
    }

    if(dob === "")
    {
        document.getElementById("errDob").innerHTML = "Select DOB";
        valid = false;
    }

    if(course === "")
    {
        document.getElementById("errCourse").innerHTML = "Select Course";
        valid = false;
    }

    if(!gender)
    {
        document.getElementById("errGender").innerHTML = "Select Gender";
        valid = false;
    }

    if(skills.length === 0)
    {
        document.getElementById("errSkill").innerHTML = "Select Skill";
        valid = false;
    }

    if(address === "")
    {
        document.getElementById("errAddress").innerHTML = "Enter Address";
        valid = false;
    }

    if(valid === false)
    {
        return;
    }

    let skillList = "";

    skills.forEach(function(skill)
    {
        skillList += skill.value + " ";
    });

    document.getElementById("card").style.display = "block";

    document.getElementById("cname").innerHTML = name;
    document.getElementById("cemail").innerHTML = email;
    document.getElementById("cdob").innerHTML = dob;
    document.getElementById("ccourse").innerHTML = course;
    document.getElementById("cgender").innerHTML = gender.value;
    document.getElementById("cskill").innerHTML = skillList;
    document.getElementById("caddress").innerHTML = address;

    if(photo)
    {
        const reader = new FileReader();

        reader.onload = function(e)
        {
            document.getElementById("cphoto").src =
            e.target.result;
        };

        reader.readAsDataURL(photo);
    }

    localStorage.setItem("name", name);
    localStorage.setItem("email", email);
    localStorage.setItem("course", course);
});