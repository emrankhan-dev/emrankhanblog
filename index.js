const postsContainer = document.getElementById("posts-container")
const archiveContainer = document.getElementById("archive-container")
const homeLink = document.getElementById("home-link")
const archiveLink = document.getElementById("archive-link")
const singlePostContainer = document.getElementById("single-post-container")
const archiveBox = document.createElement("div")

let postsArray = []
let detailsHTML = ""

homeLink.addEventListener("click", function () {
  postsContainer.classList.remove("hidden")
  archiveContainer.classList.add("hidden")
  singlePostContainer.classList.add("hidden")
  document.body.classList.remove("archive-view")
  localStorage.setItem("pageState", "home")
})

archiveLink.addEventListener("click", function () {
  postsContainer.classList.add("hidden")
  archiveContainer.classList.remove("hidden")
  singlePostContainer.classList.add("hidden")
  document.body.classList.add("archive-view")
  localStorage.setItem("pageState", "archive")
})

fetch("posts.json")
  .then(res => res.json())
  .then(data => {
    postsArray = data.sort((a, b) => new Date(b.date) - new Date(a.date))
    renderPostList()
    renderArchive()
    restoreLastState()
  })

function renderPostList() {
  postsContainer.innerHTML = `
     <h2 class="text-stone-200 pb-8 text-xl font-bold md:text-2xl">Latest Articles</h2>
  `
  postsArray.forEach((post, index) => {
    const postEl = document.createElement("section")
    postEl.className = `
      p-6 rounded mb-6 space-y-2 border border-t-2 border-slate-800 md:p-8
      hover:border-slate-600 hover:-translate-y-1 transition-all duration-500 ease-out

      relative
        after:content-[''] after:absolute after:left-0 after:bottom-0
        after:h-[1px] after:bg-green-100 after:w-0
        after:transition-all after:duration-500
        hover:after:w-full 
    `
    postEl.innerHTML = `
  <h3 class="text-slate-100 font-bold text-xl md:text-2xl cursor-pointer hover:text-slate-50">
        ${post.title}
  </h3>
  
  <p class="flex gap-x-2">
    <span class="mt-1 text-xs bg-slate-700 text-slate-300 p-1 px-2 font-semibold rounded-full">${post.date}</span> 
    <span class="mt-1 text-xs bg-slate-700 text-slate-300 p-1 px-2 font-semibold rounded-full">${post.duration}</span>
  </p>
  <p class="break-normal text-slate-300 text-sm leading-6 pt-2 md:text-lg">${post.content}</p>
  `
    postEl.querySelector("h3").addEventListener("click", () => {
      showSinglePost(post)
      localStorage.setItem("pageState", `post-${index}`)
    })
    postsContainer.appendChild(postEl)
  })
}

function showSinglePost(post) {
  postsContainer.classList.add("hidden")
  archiveContainer.classList.add("hidden")
  singlePostContainer.classList.remove("hidden")

  if (post.details) {
    if (Array.isArray(post.details)) {
      detailsHTML = post.details.map(text => `<p class="leading-7 mt-4">${text}</p>`).join("")
    } else {
      detailsHTML = `<p class="leading-7 mt-4">${post.details}</p>`
    }
  } else {
    detailsHTML = ""
  }

  singlePostContainer.innerHTML = `
    <article class="p-6 md:p-8 rounded border border border-slate-800 space-y-4 hover:border-slate-600 hover:-translate-y-1 transition-all duration-500 ease-out">
      <h2 class="text-2xl md:text-3xl font-semibold">${post.title}</h2>
      <div class="flex gap-x-4">
      <p class="text-slate-400 hover:text-slate-200 text-sm flex items-center gap-1">
      ${post.author}
      <span class="ml-2 w-1 h-1 bg-slate-400 rounded-full inline-block"></span>
      </p>
      <p class="inline-block p-1 px-2 md:p-2 md:px-4 text-xs bg-slate-700 text-slate-300 font-semibold rounded-full">${post.date}</p>
      </div>
      ${detailsHTML}
    </article>
  `
}

function renderArchive() {
  archiveBox.innerHTML = ""
  archiveBox.className = "rounded border border-slate-800 space-y-4"

  postsArray.forEach((archive, index) => {
    const archiveEl = document.createElement("div")
    archiveEl.className = "hover:bg-slate-800 grid place-items-start gap-y-2 md:flex justify-between p-4 cursor-pointer"
    archiveEl.innerHTML = `
      <span class="text-md md:text-lg  font-semibold">${archive.title}</span>
      <span class="p-1 px-2 md:p-2 md:px-4 text-xs bg-slate-700 text-slate-300 font-semibold rounded-full">${archive.date}</span>
    `
    archiveBox.appendChild(archiveEl)

    if (index < postsArray.length - 1) {
      const hr = document.createElement("hr")
      hr.className = "border border-slate-800"
      archiveBox.appendChild(hr)
    }

    archiveEl.addEventListener("click", () => {
      localStorage.setItem("pageState", `post-${index}`)
      showSinglePost(archive)
      document.body.classList.add("archive-view")
    })
  })

  archiveContainer.appendChild(archiveBox)
}

function restoreLastState() {
  const savedState = localStorage.getItem("pageState")

  if (!savedState) {
    postsContainer.classList.remove("hidden")
    archiveContainer.classList.add("hidden")
    singlePostContainer.classList.add("hidden")
    return
  }

  if (savedState === "home") {
    postsContainer.classList.remove("hidden")
    archiveContainer.classList.add("hidden")
    singlePostContainer.classList.add("hidden")
  } else if (savedState === "archive") {
    postsContainer.classList.add("hidden")
    archiveContainer.classList.remove("hidden")
    singlePostContainer.classList.add("hidden")
  } else if (savedState.startsWith("post-")) {
    const postIndex = parseInt(savedState.split("-")[1])
    if (!isNaN(postIndex) && postsArray[postIndex]) {
      showSinglePost(postsArray[postIndex])
    }
  }
}
