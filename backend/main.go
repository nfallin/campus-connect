package main

import (
	"campus_connect/Controller"
	"campus_connect/Model"
	"os"
)

func main() {

	dbPath := os.Getenv("CAMPUS_CONNECT_DB_PATH")
	if dbPath == "" {
		dbPath = "campus_connect.db"
	}

	db, err := Model.Init(dbPath)
	if err != nil {
		panic(err)
	}
	defer db.Close()

	repository := Model.NewRepository(db)
	if err := Controller.Serve(repository); err != nil {
		panic(err)
	}
}
