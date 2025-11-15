import { email } from './../node_modules/zod/src/v4/core/regexes';

import express, { NextFunction, Request, Response } from 'express' ;
import cors from 'cors'
import { MongoClient, ServerApiVersion } from 'mongodb';
import config from './app/config';
import status from 'http-status';
import z, { ZodError } from 'zod';
import nodemailer from 'nodemailer';

const app = express()
const port = 3001

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello World!')
}) ;


const sendMail=async(orderInfo:any)=>{
  
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: config.node_mail_user,
    pass: config.node_mail_password,
  },
});
  const info = await transporter.sendMail({
    from: 'MTSTECH,<md.tawhid.khan1998@gmail.com>',
    to:orderInfo.email,
    subject: "CONGRATULATION  ON YOUR ORDER",
    text: "Thank you for placing your order with MTSTECH!",// plain‑text body
    html:`<div><h1>HI , ${orderInfo.name}</h1><p>We have received your order for "<strong>${orderInfo.category}</strong>". Our team will contact you within 7 days.</p>
    <p>We appreciate your trust in us.</p>
    <p>Best regards,<br>MTSTECH Team</p></div> `,//html content   
  });

  console.log("Message sent:", info.messageId);

  const  myInfo=await transporter.sendMail({
    from: 'MTSTECH,<md.tawhid.khan1998@gmail.com>',
    to:'md.tawhid.khan1998@gmail.com',
    subject: "ALHAMDULILLAH, you get an order",
    text: "you get an order",// plain‑text body
    html:`<div><h1>name :${orderInfo.name}</h1><p>email:${orderInfo.email}</p><p>contact number:${orderInfo.contact}</p><p>company name:${orderInfo.companyName}</p><p>${orderInfo.category}</p>
    <p>Best regards,<br>MTSTECH Team</p></div> `,//html content   
  });
}



const orderValidation = z.object({
  body: z.object({
    name: z.string(),
    email: z.string().email("Invalid email format"),
    contact: z.string(),
    companyName: z.string().optional(),
    category: z.string()
  })
});


const validateRequest = (schema:any) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
       
      });
      next();
    } catch (error) {
      next(error);
    }
  };
};

  




const uri = `mongodb+srv://${config.db_user}:${config.db_password}@cluster0.vmhty.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const orderCollection=client.db("MTS").collection('Order');

    app.post('/order',validateRequest(orderValidation),async(req:Request,res:Response)=>{
      try {
        const orderData=req.body  ;
      const result= await orderCollection.insertOne(orderData);
       const orderInfo={
        ...orderData,       
       }
       
       

       await sendMail(orderInfo) ;
      
      res.send({
        status:status.OK,
        success:true,
        message:"Order placed successfully! Check your email for confirmation. ",
        data:result 
      }) ;
      
      } catch (error) {
        console.log(error)
      }
      
    })



  
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}

run().catch(console.dir);


// GLOBAL ERROR HANDLER (should be here, before run(), before app.listen)
app.use((err: any, req: Request, res: Response, next: NextFunction) => {

  if (err instanceof ZodError) {
      ;
    return res.status(400).json({
      success: false,
      errors:err
    });
  }

  return res.status(500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});





app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
