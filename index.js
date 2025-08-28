const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 8080
const DATA_FILE = path.join(__dirname, 'todos.json')

const readTodos = () => {
    const data = fs.readFileSync(DATA_FILE, 'utf8')
    return JSON.parse(data)
}

const wirteTodo = (todo) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(todo, null, 2))
}

const server = http.createServer((req, res) => {

    let pathName = req.url
    let method = req.method


    // ========================== Read Todos ==========================
    if (pathName == '/' && method == 'GET') {
        res.end(JSON.stringify(readTodos()))
    }



    // ========================== Write Todo with title ==========================
    if (pathName == '/' && method == 'POST') {

        let body = ''
        req.on('data', (chank) => {
            body += chank.toString()
        })
        req.on('end', () => {
            const { title } = JSON.parse(body)
            const todos = readTodos()
            const newTodo = {
                id: todos.length + 1,
                title,
                complete: false
            }
            todos.push(newTodo)
            wirteTodo(todos)
            res.end(JSON.stringify(todos))
            // res.end(JSON.stringify({ "Success": "Todo Created" }))
        })
    }




    // ========================== Delete Todo by id ==========================
    if (pathName == '/delete' && method == 'POST') {

        let body = ''
        req.on('data', (chank) => {
            body += chank.toString()
        })

        req.on('end', () => {
            const { id } = JSON.parse(body)
            const todos = readTodos()
            const newTodos = todos.filter((item) => item.id !== id)
            wirteTodo(newTodos)
            res.end(JSON.stringify(newTodos))
            // res.end(JSON.stringify({ "Success": "Todo Deleted" }))
        })
    }



    // ========================== Edit Todo by id ==========================
    if (pathName == '/edit' && method == 'POST') {

        let body = ''
        req.on('data', (chank) => {
            body += chank.toString()
        })

        req.on('end', () => {
            const { id, title } = JSON.parse(body)

            const todos = readTodos()
            const targetedTodoIndex = todos.findIndex((item) => item.id == id)

            const editedTodo = {
                id: todos[targetedTodoIndex].id,
                title: title,
                completed: todos[targetedTodoIndex].completed
            }

            todos[targetedTodoIndex] = editedTodo

            wirteTodo(todos)
            res.end(JSON.stringify(todos))
            // res.end(JSON.stringify({ "Success": "Todo Edited" }))
        })
    }

})


server.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`)
})