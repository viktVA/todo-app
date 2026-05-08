import { Task } from './tasks.js';
import { EventListTask, EventsSetting } from './events.js';
import { RenderListTask } from './render.js';
import './styles/style.css';

class MainRender {
  // Первый рендеринг страницы - основа структуры

  constructor() {
    this.app = document.getElementById('app');
  }

  init() {
    // главная функция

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
    //Рендеринг блока для добавления задачи

    element.innerHTML = `
            <h3 class="add-task__title">Добавить задачу</h3>
            <form class="add-task__form">
                <input class="add-task__input" type="text" placeholder="Название задачи..." name="add-task_input">
                <div class="add-task__dropdown dropdown">
                    <button class="dropdown__button" type="button" name="add-task_dropdown">Выбрать</button>
                </div>
                <button class="add-task__button" type="submit" name="add-task_submit">Добавить</button>
            </form>
        `;

    const dropdown = document.querySelector('.add-task__dropdown');
    this.#dropdownList(dropdown);
  }

  #dropdownList(dropdown) {
    //Рендеринг кастомного дропдауна - для блока фильтрации и добавления задачи

    const list = document.createElement('ul');
    list.classList = 'dropdown__list';
    list.style.display = 'none';
    list.innerHTML = `
            ${dropdown === document.querySelector('.filter__dropdown') ? `<li class="dropdown__item" data-status="-1">Все статусы</li>` : ''}
            <li class="dropdown__item" data-status="0">Ожидает</li>
            <li class="dropdown__item" data-status="1">Активен</li>
            <li class="dropdown__item" data-status="2">Завершен</li>
        `;
    dropdown.prepend(list);
  }

  #filter(element) {
    // Рендеринг блока фильтрации списка задач

    element.innerHTML = `
            <h3 class="filter__title">Фильтрация & Сортировка</h3>
            <form class="filter__form">
                <label for="id">Поиск по номеру задачи</label>
                <input type="text" placeholder="ID" name="filter_id">
                <div class="filter__dropdown dropdown">
                     <button class="dropdown__button" type="button" name="filter_dropdown">Все статусы</button>
                </div>
                <button class="filter__date-button" type="button" name="filter_date">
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
  // Управление всем приложением

  #bd; // Список задач - map
  #renderList; // класс для рендеринга списка задач
  #tasks; // класс для работы со списком задач - логика добавления, удаления и тд
  #eventSetting; // класс для событий блока Настройки (блок фильтрации + блок добавления задачи)
  #eventListTask; // класс для событий всех задач

  constructor() {
    //Инициализация
    this.#initRender();
    this.#initBD();
    this.#initEvents();

    //Запуск событий
    this.#eventSetting.managerEvents();
    this.#eventListTask.managerEvents();
  }

  #initBD() {
    //Инициализация базы данных

    this.#bd = new Map();
    this.#bd.set('lastId', 0);

    this.#tasks = new Task(this.#bd);
  }

  #initRender() {
    //Инициализация всего что связано с рендером

    this.firstRender = new MainRender();
    this.firstRender.init();
    this.#renderList = new RenderListTask();
  }

  #initEvents() {
    //Инициализация всех событий

    const objectClasses = {
      bd: this.#bd,
      tasks: this.#tasks,
      render: this.#renderList,
    };

    this.#eventListTask = new EventListTask(objectClasses);
    this.#eventSetting = new EventsSetting(objectClasses);
  }
}

function main() {
  const point = new Manager();
}
main();
