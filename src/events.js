import { getId } from './utils/getId.js';

export class EventsSetting {
  // Все события связанные с блоком Настройка (блок фильтрации + блок добавления задачи)

  #bd;
  #tasks;
  #render;

  constructor({ bd, tasks, render }) {
    //Инициализация всех приватных полей
    this.#bd = bd;
    this.#tasks = tasks;
    this.#render = render;

    //Инициализация остальных полей
    this.addForm = document.querySelector('.add-task__form');
    this.filterForm = document.querySelector('.filter__form');

    this.params = {
      status: null,
      id: null,
      date: null,
    };
  }

  managerEvents() {
    // Управление всеми событиями

    //Включение событий кастомных дропдаунов
    const addDropdown = document.querySelector('.add-task__dropdown');
    const filterDropdown = document.querySelector('.filter__dropdown');

    this.#initEventDropdown(addDropdown);
    this.#initEventDropdown(filterDropdown);

    //Включение события добавления задачи
    this.#initEventAddTask();

    //Включение события фильтрации и сортировки
    this.#initEventFilter();
  }

  #initEventDropdown(dropdown) {
    //События дропдауна - add-task и filter

    const button = dropdown.querySelector('.dropdown__button');
    const list = dropdown.querySelector('.dropdown__list');

    //клик на дропдаун
    button.addEventListener('click', () => {
      if (list.style.display === 'inline-block') {
        list.style.display = 'none';
      } else {
        list.style.display = 'inline-block';
      }
    });

    //клик на опции дропдауна
    list.addEventListener('click', (event) => {
      const item = event.target.dataset.status;
      button.textContent =
        item === '0'
          ? 'Ожидает'
          : item === '1'
            ? 'Активен'
            : item === '-1'
              ? 'Все статусы'
              : 'Завершен';
      list.style.display = 'none';
    });
  }

  #initEventAddTask() {
    //Событие добавления задачи

    this.addForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const input = this.addForm.elements['add-task_input'];
      const dropdown = this.addForm.elements['add-task_dropdown'];
      const task = {
        text: input.value,
        status: dropdown.textContent === 'Ожидает' ? 0 : dropdown.textContent === 'Активен' ? 1 : 2,
      };

      this.#handleAddTask(task);

      //Очистка полей
      input.value = '';
      dropdown.textContent = 'Выбрать';
    });
  }

  #handleAddTask(task) {
    // Управление рендерингом и логикой добавления задачи

    //Логика
    this.#tasks.add(task);
    const id = this.#bd.get('lastId');
    const lastTask = this.#bd.get(id);

    //Рендер
    const tasksHTTP = document.querySelector('.tasks__list');
    this.#render.renderAddTask(tasksHTTP, lastTask);
    this.#updateScale();
  }

  #initEventFilter() {
    //События фильтрации и сортировки

    const dropdown = this.filterForm.elements['filter_dropdown'];
    const dateButton = this.filterForm.elements['filter_date'];
    const idInput = this.filterForm.elements['filter_id'];

    this.#handleFilterDropdown(dropdown);
    this.#handleFilterDate(dateButton);
    this.#handleFilterId(idInput);
  }

  #handleFilterDropdown(button) {
    // Обработчик срабатывает при изменении текста кнопки дропдауна

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' || mutation.type === 'characterData') {
          if (button.textContent === 'Все статусы') {
            this.params.status = null;
          } else {
            const status = button.textContent;
            this.params.status = status === 'Ожидает' ? 0 : status === 'Активен' ? 1 : 2;
          }
          this.#handleStartFilter();
        }
      });
    });
    const config = { childList: true, characterData: true, subtree: true };
    observer.observe(button, config);
  }

  #handleFilterDate(button) {
    // Обработчик срабатывает при клике на кнопку сортировки по дате

    button.addEventListener('click', (event) => {
      const element = event.target.closest('button');
      const p = element.querySelector('p');
      const svg = element.querySelector('.filter__sort-arrow');

      if (p.textContent === 'По дате' || p.textContent === 'Сначала старые') {
        this.params.date = true;
        p.textContent = 'Сначала новые';
        svg.style.transform = 'rotate(0deg)';
      } else if (p.textContent === 'Сначала новые') {
        this.params.date = false;
        p.textContent = 'Сначала старые';
        svg.style.transform = 'rotate(180deg)';
      }
      this.#handleStartFilter();
    });
  }

  #handleFilterId(input) {
    //Обработчик срабатывает при изменении value в input фильтрации по ID

    input.addEventListener('change', (event) => {
      const element = event.target;

      if (element.value === '') {
        this.params.id = null;
      } else {
        this.params.id = Number(element.value);
      }
      this.#handleStartFilter();
    });
  }

  #handleStartFilter() {
    // Управление логикой фильтрации и рендеринга списка задач

    const listArray = this.#conversionToArray();
    const filterListArray = this.#tasks.filter(listArray, this.params);
    this.#render.renderFilterArray(filterListArray);
  }

  #conversionToArray() {
    // Функция для преобразования Map -> Array

    return Array.from(this.#bd.values()).filter((el) => typeof el === 'object');
  }

  #updateScale() {
    //Управление обновлением шкалы прогресса - логика + рендеринг

    const precent = +this.#tasks.calculationCompeted().toFixed(0);
    this.#render.renderScale(precent);
  }
}

export class EventListTask {
  // Все события связанные с задачами

  #bd;
  #tasks;
  #render;

  constructor({ bd, tasks, render }) {
    this.#bd = bd;
    this.#tasks = tasks;
    this.#render = render;
  }

  managerEvents() {
    // Управление всеми событиями

    //Включение событий клика на задачу
    this.#initEventsClick();
    this.#initEventEditTitle();
  }

  #initEventsClick() {
    //События клика на кнопки статуса и удаления задачи

    const listHTTP = document.querySelector('.tasks__list');

    listHTTP.addEventListener('click', (event) => {
      const element = event.target;

      if (element.classList[0] === 'item__button' || element.classList[0] === 'item__trash') {
        const itemParent = element.closest('.item');
        const id = getId(itemParent);

        if (element.classList[0] === 'item__button') {
          this.#handleUpdateStatusButton(id, itemParent, element);
        } else {
          this.#handleDeleteButton(id, itemParent);
        }
      }
    });
  }

  #initEventEditTitle() {
    // Событие редактирования названия при двойном клике

    const listHTTP = document.querySelector('.tasks__list');
    listHTTP.addEventListener('dblclick', (event) => {
      const element = event.target;

      if (element.classList[0] === 'item__title') {
        element.contentEditable = true;
        element.focus();

        element.addEventListener('blur', this.#handleBlurTitle.bind(this));
        element.addEventListener('keydown', this.#handleBlurTitle.bind(this));
      }
    });
  }

  #handleBlurTitle(event) {
    //Обработчик для редактирования названия задачи - логика снятия прослушивания события на элементе

    if ((event.type === 'keydown' && event.key === 'Enter') || event.type === 'blur') {
      const elementTarget = event.target;
      const itemParent = elementTarget.closest('.item');
      const id = getId(itemParent);
      const task = this.#bd.get(id);

      if (elementTarget.textContent === '') {
        elementTarget.textContent = 'Без названия';
      }
      task.text = elementTarget.textContent;
      if (event.type === 'keydown') {
        elementTarget.blur();
      }

      elementTarget.removeEventListener('blur', this.#handleBlurTitle);
      elementTarget.removeEventListener('keydown', this.#handleBlurTitle);
    }
  }

  #handleUpdateStatusButton(id, parent, element) {
    //Обработчик для обновления статуса задачи

    //Старый статус
    const oldModifiedParent = parent.classList[1];
    const oldModifiedButton = element.classList[1];

    const flagUpdate = this.#tasks.mark(id); //обновление статуса задачи

    if (flagUpdate) {
      const task = this.#bd.get(id);
      const newModified = task.status === 0 ? 'expect' : task.status === 1 ? 'active' : 'completed';
      const newModifiedParent = `tasks__item_status-${newModified}`;
      const newModifiedButton = `item__button_status-${newModified}`;

      element.classList.replace(oldModifiedButton, newModifiedButton);
      parent.classList.replace(oldModifiedParent, newModifiedParent);

      element.textContent =
        task.status === 0 ? 'Ожидает' : task.status === 1 ? 'Активен' : 'Завершен';
      this.#updateScale();
    }
  }

  #handleDeleteButton(id, parent) {
    //Обработчик для удаления задачи

    this.#tasks.remove(id);
    parent.remove();
    this.#updateScale();
  }

  #updateScale() {
    const precent = +this.#tasks.calculationCompeted().toFixed(0);
    this.#render.renderScale(precent);
  }
}
