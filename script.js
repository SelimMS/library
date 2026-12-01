const library = document.querySelector('.library')
const books = document.querySelector('.books')
const bookCount = document.querySelector('#bookCount')
const themeToggle = document.querySelector('#themeToggle')
const myLibrary = []

const updateThemeControl = theme => {
  const isDark = theme === 'dark'
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode')
  themeToggle.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode')
  themeToggle.querySelector('.themeIcon').textContent = isDark ? '☀' : '☾'
}

const savedTheme = localStorage.getItem('theme')
const initialTheme = savedTheme === 'dark' ? 'dark' : 'light'
document.documentElement.dataset.theme = initialTheme
updateThemeControl(initialTheme)

themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme
  localStorage.setItem('theme', theme)
  updateThemeControl(theme)
})

const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

const cardHtml = book => `
  <h2 id="title">${escapeHtml(book.title)}</h2>
  <div class="bookAttributes">
    <p><strong>Author:</strong> ${escapeHtml(book.author)}</p>
    <p><strong>Year:</strong> ${escapeHtml(book.year)}</p>
    <p><strong>Description:</strong> ${escapeHtml(book.description)}</p>
    <p><strong>ID:</strong> ${escapeHtml(book.id)}</p>
  </div>
  <div class="bookButtons">
    <button class="deleteBtn" data-id="${book.id}" title="Delete Book"><iconify-icon icon="mdi:delete-circle-outline" height="30px" style="color: dimgrey;"></iconify-icon></button>
    <button class="statusBtn" data-id="${book.id}" value="read" title="Mark as Read"><iconify-icon icon="mdi:checkbox-marked-circle-outline" height="30px" style="color: green;"></iconify-icon></button>
    <button class="statusBtn" data-id="${book.id}" value="reading" title="Mark as Reading"><iconify-icon icon="mdi:dots-horizontal-circle-outline" height="30px" style="color: goldenrod;"></iconify-icon></button>
    <button class="statusBtn" data-id="${book.id}" value="notRead" title="Mark as Not Read"><iconify-icon icon="mdi:circle-off-outline" height="30px" style="color: red;"></iconify-icon></button>
  </div>`

const updateCount = () =>
  bookCount.innerHTML = `Total Books: <strong>${myLibrary.length}</strong>`

function addBook(title, author, year, description, status) {
  const book = { title, author, year, description, status, id: crypto.randomUUID() }
  myLibrary.push(book)
  return book
}

function addCard(book) {
  const element = document.createElement('div')
  element.className = `book ${book.status}`
  element.dataset.id = book.id
  element.innerHTML = cardHtml(book)
  books.appendChild(element)
}

for (const [title, author, year, description, status] of [
  ['The Great Gatsby', 'F. Scott Fitzgerald', 1925, 'A novel about the American dream.', 'read'],
  ['To Kill a Mockingbird', 'Harper Lee', 1960, 'A novel about racial injustice in the Deep South.', 'notRead'],
  ['1984', 'George Orwell', 1949, 'A dystopian novel about totalitarianism and surveillance.', 'reading']
]) addCard(addBook(title, author, year, description, status))
updateCount()

const newBookBtn = document.createElement('button')
newBookBtn.textContent = 'Add New Book'
newBookBtn.id = 'bookBtn'
newBookBtn.addEventListener('click', () => {
  newBookBtn.disabled = true
  const form = document.createElement('div')
  form.className = 'book bookForm'
  form.innerHTML = `
    <label for="titleInput">Title:</label><input type="text" id="titleInput" placeholder="Title" required>
    <label for="authorInput">Author:</label><input type="text" id="authorInput" placeholder="Author" required>
    <label for="yearInput">Year:</label><input type="number" id="yearInput" placeholder="Year" min="0" max="2026" required>
    <label for="status">Status:</label>
    <select id="status" name="status">
      <option value="read">Completed</option>
      <option value="notRead">Plan to read</option>
      <option value="reading">Reading</option>
    </select>
    <label for="descriptionInput">Description:</label><textarea id="descriptionInput" placeholder="Description" required></textarea>
    <input type="button" id="saveBtn" value="Add Book">`
  books.appendChild(form)

  form.querySelector('#saveBtn').addEventListener('click', () => {
    const fields = {
      title: form.querySelector('#titleInput'),
      author: form.querySelector('#authorInput'),
      year: form.querySelector('#yearInput'),
      description: form.querySelector('#descriptionInput')
    }
    const values = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]))

    for (const [key, field] of Object.entries(fields))
      field.style.borderColor = values[key] ? '#ccc' : 'red'

    if (Object.values(values).some(value => !value)) return

    const book = addBook(values.title, values.author, values.year, values.description, form.querySelector('#status').value)
    form.className = `book ${book.status}`
    form.dataset.id = book.id
    form.innerHTML = cardHtml(book)
    newBookBtn.disabled = false
    updateCount()
  })
})

books.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  const element = button.closest('.book')
  const id = button.dataset.id

  if (button.classList.contains('deleteBtn')) {
    const index = myLibrary.findIndex(book => book.id === id)
    if (index >= 0) myLibrary.splice(index, 1)
    element.remove()
    updateCount()
  }

  if (button.classList.contains('statusBtn')) {
    const book = myLibrary.find(book => book.id === id)
    if (!book) return
    book.status = button.value
    element.classList.remove('read', 'notRead', 'reading')
    element.classList.add(book.status)
  }
})

library.appendChild(newBookBtn)
