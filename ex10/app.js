const http = require("http");
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

const client = new MongoClient("mongodb://localhost:27017");

http.createServer(function(req, res){

    if(req.url == "/"){
        res.writeHead(200, {"Content-Type": "text/html"});
        fs.createReadStream(path.join(__dirname, "home.html")).pipe(res);
    }

    else if(req.url == "/server" && req.method == "POST"){
        let rawData = "";

        req.on("data", function(data){
            rawData += data;
        });

        req.on("end", async function(){
            let form = new URLSearchParams(rawData);

            let user = {
                Name: form.get("name"),
                Password: form.get("password"),
                Age: form.get("age"),
                "Mobile Number": form.get("mobile"),
                Email: form.get("email"),
                Gender: form.get("gender"),
                State: form.get("state"),
                Skills: form.getAll("skills").join(", ")
            };

            try{
                await client.connect();
                let users = client.db("userdb").collection("users");

                let result = await users.insertOne(user);
                console.log("1 document inserted");

                let data = await users.findOne({ _id: result.insertedId });

                res.writeHead(200, {"Content-Type": "text/html"});
                res.write("<h2 style='color:blue;text-align:center'>User Submitted Details</h2>");
                res.write("<table border='1' cellpadding='8' align='center'>");

                for(let key in data){
                    if(key != "_id"){
                        res.write("<tr><td>" + key + "</td><td>" + data[key] + "</td></tr>");
                    }
                }

                res.write("</table>");
                res.end();
            }
            catch(err){
                console.log(err);
                res.writeHead(500, {"Content-Type": "text/html"});
                res.end("<h3 style='color:red;text-align:center'>Could not connect to MongoDB. Make sure the MongoDB server is running.</h3>");
            }
        });
    }

    else{
        res.writeHead(404, {"Content-Type": "text/html"});
        res.end("<h3>Page not found</h3>");
    }

}).listen(6000, function(){
    console.log("Server listening at http://localhost:6000");
});
