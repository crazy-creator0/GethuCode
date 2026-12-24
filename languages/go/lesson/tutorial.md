# Go: From the First Line to Your Own Server

## Chapter 1 — First Steps

```go
package main

import "fmt"

func main() {
	fmt.Println("Vanakkam!")
}
```

```go
// input: Mani
package main

import (
	"fmt"
	"net/http"
)

func main() {
	x := 5
	http.HandleFunc("GET /hi", func(w http.ResponseWriter, r *http.Request) { fmt.Fprintln(w, "hi") })
	http.ListenAndServe(":8080", nil)
}
// try: GET /hi
```
