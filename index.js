const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken')
const cookieParser = require('cookie-parser')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config(); 


const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
    origin: ['http://localhost:5173'],
    credentials: true
}));
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ylskxp9.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        await client.connect();


        const jobsCollection = client.db('careerCode').collection('jobs')

        const applicationCollection = client.db('careerCode').collection('application')


        app.post('/jwt', async (req, res) => {
            const {email} = req.body;
            const user = { email }
            const token = jwt.sign(user, process.env.JWT_ACCESS_SECRET, {expiresIn: '1h'});
            res.send({token}) 
        })

        app.get('/jobs', async(req, res) => {
            const email = req.query.email;
            const query = {};
            if(email){
                query.hr_email= email
            }
            const cursor = jobsCollection.find(query);
            const result = await cursor.toArray();
            res.cookie('token', token, {
                httpOnly:true,
                secure: false
            })
            res.send(result)
        })

        app.get('/jobs/:id', async(req, res) => {
            const id = req.params.id;
            const query = {_id: new ObjectId(id)}
            const result = await jobsCollection.findOne(query);
            res.send(result)
        })
        
        app.get('/applications', async(req, res) => {
            const email = req.query.email;
            const query = {applicant: email}
            const result = await applicationCollection.find(query).toArray();
            res.send(result)

        })

        app.post('/application', async(req, res) => {
            const application = req.body;
            const result = await applicationCollection.insertOne(application);
            res.send(result);

        })


        app.post('/jobs', async(req, res) => {
            newJob = req.body;
            console.log(newJob);
            const result = await jobsCollection.insertOne(newJob);
            res.send(result)

        })


        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } catch (error) {
        console.error("MongoDB connection failed:", error);
    }
}
run().catch(console.dir);

app.get('/', (req, res) => {
    res.send("Career code server is running");
});

app.listen(port, () => {
    console.log(`Career code server is running on port ${port}`);
});
