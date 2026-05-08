//инициализация
import {Task} from "./tasks.js";
import {EventListTask, EventsSetting} from "./events.js";
import {RenderListTask} from "./render.js";
import './styles/style.css';

class MainRender {
    constructor() {
        this.app = document.getElementById('app');
    }
    init() {
        this.app.innerHTML = `
                <header class="header">
                <div class="container">
                    <h1 class="header__title">Fresh & Juicy Tasks</h1>
                    <div class="header__setting setting">
                        <div class="setting__add-task add-task">
                    
                        </div>
                        <div class="setting__filter filter">
                    
                        </div>
                        
                    </div>
                    <div class="header__scale scale">
                            <p class="scale__progress">0%</p>
                            <div class="scale__progress-fill"></div>
                     </div>
                 </div>
                </header>
                <main class="content">
                   <div class="container">
                    <div class="tasks">
                            <div class="tasks__list">
                            
                            </div>
                    </div>
                  </div>
                </main>

        `;

        const addTaskHttp = document.querySelector('.setting__add-task');
        const filterHttp = document.querySelector('.filter');

        this.#addTask(addTaskHttp);
        this.#filter(filterHttp);
    }

    #addTask(element) {
        element.innerHTML = `
            <h3 class="add-task__title">Добавить задачу</h3>
            <form class="add-task__form">
                <input class="add-task__input" type="text" placeholder="Название задачи..." name="add-input">
                <div class="add-task__dropdown dropdown">
                    <button class="dropdown__button" type="button" name="dropdown-add-button">Выбрать</button>
                </div>
                <button class="add-task__button" type="submit" name="add-button">Добавить</button>
            </form>
        `;

        const dropdown = document.querySelector('.add-task__dropdown');
        this.#dropdownList(dropdown);
    }

    #dropdownList(dropdown) {
        const list = document.createElement('ul');
        list.classList = 'dropdown__list';
        list.style.display = 'none';
        list.innerHTML = `
            ${dropdown === document.querySelector('.filter__dropdown') ? `<li class="dropdown__item" data-status="-1">Все статусы</li>`: ''}
            <li class="dropdown__item" data-status="0">Ожидает</li>
            <li class="dropdown__item" data-status="1">Активен</li>
            <li class="dropdown__item" data-status="2">Завершен</li>
            
        `;

        dropdown.prepend(list);
    }

    #filter(element) {
        element.innerHTML = `
            <h3 class="filter__title">Фильтрация & Сортировка</h3>
            <form class="filter__form">
                <label for="id">Поиск по номеру задачи</label>
                <input type="text" placeholder="ID" name="id">
                <div class="filter__dropdown dropdown">
                     <button class="dropdown__button" type="button" name="dropdown-filter-button">Все статусы</button>
                </div>
                <button class="filter__date-button" type="button" name="date">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <p>По дате</p>
                    <svg class="filter__sort-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 15 12 9 18 15"></polyline>
                    </svg>
                </button>
            </form>
        `;

        const dropdown = document.querySelector('.filter__dropdown');
        this.#dropdownList(dropdown);

    }

}

class Manager {
    #bd;
    #renderList;
    #tasks;
    #eventSetting;
    #eventListTask;

    constructor() {
        this.#bd = new Map();
        this.#bd.set('lastId',0);
        this.#tasks = new Task(this.#bd);

        this.firstRender = new MainRender();
        this.#initPage();

        this.#renderList = new RenderListTask();
        this.#eventListTask = new EventListTask(this.#bd,this.#tasks, this.#renderList);
        this.#eventSetting = new EventsSetting(this.#bd,this.#tasks, this.#renderList,this.#eventListTask);
        this.#addTask();
        this.#filterList();


        this.#eventListTask.initStatusButton(this.#tasks);


    }

    #initPage() {
        this.firstRender.init();

    }

    #addTask() {

        this.#eventSetting.initAddButton(this.#tasks,this.#renderList);
    }

    #filterList() {
        this.#eventSetting.initFilter(this.#tasks,this.#renderList);

    }



}



function main() {
    const point = new Manager();

}
main();