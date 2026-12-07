# The Odin Project: Where's Waldo (Backend)

This is a solution for the [Blog API Project](https://www.theodinproject.com/lessons/nodejs-where-s-waldo-a-photo-tagging-app) as part of The Odin Project curriculum.



## Table of contents

- [The Odin Project: Where's Waldo (Backend)](#the-odin-project-wheres-waldo-backend)
  - [Table of contents](#table-of-contents)
  - [🎯 Overview](#-overview)
  - [🚀 Features](#-features)
    - [1. Database \& Prisma ORM:](#1-database--prisma-orm)
    - [2. Database Seeding:](#2-database-seeding)
    - [3. Server-Side Game Validation:](#3-server-side-game-validation)
    - [4. Score Submission \& Leaderboard Ranking:](#4-score-submission--leaderboard-ranking)
  - [🔗 Links](#-links)
  - [🛠️ Tech Stack](#️-tech-stack)
  - [📋 Pre-Requisites](#-pre-requisites)
  - [⚙️ Getting Started](#️-getting-started)
    - [1. Clone the Repository](#1-clone-the-repository)
    - [2. Environment Setup](#2-environment-setup)
    - [3. Database Setup](#3-database-setup)
    - [4. Prisma Migrations:](#4-prisma-migrations)
    - [5. Start the Server:](#5-start-the-server)
  - [📂 Project Structure](#-project-structure)



## 🎯 Overview

This backend project is for managing game play for Where's Waldo find character puzzle game. It is built with Node.js and Express and consists RESTful APIs which help with the game play. The backend uses Prisma ORM for creating models with relational data and interact with the database.



## 🚀 Features


### 1. Database & Prisma ORM:
      
  - **Relational Modeling:** Uses a Prisma schema to define and manage structured, relational models (such as scenes, characters, and scores).
  - **Database Management:** Seamlessly handles database connections, migrations, and queries.
  

### 2. Database Seeding:

  - **Initial Game Data:**  Uses `script.js` to populate the database with playable game scenes and character coordinates.
  - **Clean Resets:** Automatically clears existing records prior to seeding to prevent duplicate entries.
  - **Images:** All images are stored on Cloudinary and url strings are stored in the database to separate concerns.
  - **Data Delivery:** Serves stored scene and character data to the frontend upon request.
      

### 3. Server-Side Game Validation:

  - **Game Session:** Game session is created for every game play and it's id is used to track the whole game play steps to prevent cheating by the player.
  - **Character Validation**: Validates character selection coordinates on the backend rather than trusting client-side checks. Click data is validated and sanitized, and checked against game session id for each round.
  - **Game Time** Tracks and verifies game completion times on the server to prevent client-side manipulation. Start and finish times are registered on the backend to calculate game completion time rather than relying on the client.


### 4. Score Submission & Leaderboard Ranking:

  - **Persistent Storage:** Scores are saved to the database upon submission by the user.
  - **Dynamic Ranking:** Orders scores and adds ranks on the backend to ensure accuracy and fairness.
  - **Input Validation:** Name input is validated and sanitized using `express-validator` to prevent empty or overly long text.



## 🔗 Links

- [Solution URL](https://github.com/py-code314/where-is-waldo-backend)



## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database & ORM:** PostgreSQL & Prisma


## 📋 Pre-Requisites

Before you begin, make sure you have the following tools installed on your machine:

- **Node.js** ( [Installation instructions](https://www.theodinproject.com/lessons/foundations-installing-node-js) )
- **npm** ( Installing Node also installs npm alongside it. )
- **PostgreSQL** ( [Installation instructions](https://www.theodinproject.com/lessons/nodejs-installing-postgresql#assignment) )
- **Git** ( [Installation & Setup](https://www.theodinproject.com/lessons/foundations-setting-up-git) )


## ⚙️ Getting Started


### 1. Clone the Repository

  - Run `git clone https://github.com/py-code314/where-is-waldo-backend` to clone the repository.
  - Run `cd where-is-waldo-backend` to navigate to the project directory.
  - Run `npm install` to install dependencies.
   

### 2. Environment Setup

  - Create `.env` file in root directory
  - Configure the required environment variables based on the `.env.sample` file.


### 3. Database Setup

  - Enter the PostgreSQL shell by running `psql` in your terminal.
  - Create a new db by running `CREATE DATABASE where_is_waldo;`****
  - Run `\l` to check if the db was created.
  - Exit the shell by using `\q` + Enter.


### 4. Prisma Migrations:

  - Run `npx prisma migrate dev` to create tables in database based on the schema.
  - Run `npx prisma generate` to generate the Prisma Client.


### 5. Start the Server:

  - Run the application in development mode by running the command `npm start`.



## 📂 Project Structure

```
├── controllers/            # Handle requests from frontend
├── errors/                 # Custom error handling classes
├── generated/              # Generated code by Prisma
│── lib/                    # Prisma setup          
├── middleware/             # Custom middleware for data validation and error handling
├── prisma/                 # Prisma schema definitions and migration history
├── routes/                 # API endpoint routing definitions     
├── .babelrc/               
├── .env                    # Environment variables       
├── .env.sample             # Template for required environment variables     
├── .gitignore                     
├── .prettierrc                   
├── app.js                  # Main entry point and server setup
├── eslint.config.js
├── package-lock.json
├── package.json            # Project dependencies and scripts
├── prisma7.config.js
├── README.md               # Project documentation
└── script.js               # File for adding initial game data
``` 

