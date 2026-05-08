
export class EventsSetting{
    #bd;
    #tasks;
    #render;
    #eventListTask;
    constructor(bd,tasks,render,eventListTask) {
        this.addForm = document.querySelector('.add-task__form');
        this.filterForm = document.querySelector('.filter__form');

        this.#bd = bd;
        this.#eventListTask = eventListTask;
        this.#tasks = tasks;
        this.#render = render;
        this.#initDropdown(document.querySelector('.add-task__dropdown'));
        this.#initDropdown(document.querySelector('.filter__dropdown'));

        this.params = {
            'status': null ,
            'id': null,
            'date': null
        }
    }

    initAddButton(){
        //Логика добавления задачи в map (без рендера)

        this.addForm.addEventListener('submit',(event) => {
            event.preventDefault();
            const input = this.addForm.elements['add-input'];
            const dropdown = this.addForm.elements['dropdown-add-button'];

            const task = {
                'text': input.value,
                'status': dropdown.textContent === 'Ожидает' ? 0 : dropdown.textContent === 'Активен' ? 1 : 2
            }

            this.#tasks.add(task);
            input.value = '';
            dropdown.textContent = 'Выбрать';

            const lastTask = this.#bd.get(this.#bd.get('lastId'));
            this.#render.add(lastTask);
            this.#eventListTask.updateScale();

        });
    }

    #initDropdown(dropdown) {
        //События дропдауна - и add-task и filter
        const button = dropdown.querySelector('.dropdown__button');
        const list = dropdown.querySelector('.dropdown__list');

        button.addEventListener('click' , (event) => {
            if (list.style.display === 'inline-block') {
                list.style.display = 'none'
            } else {
                list.style.display = 'inline-block'
            }
        });

        list.addEventListener('click', (event) => {
            const item = event.target.dataset.status;
            button.textContent = item === '0' ? 'Ожидает' : item === '1' ? 'Активен' : item === '-1' ? 'Все статусы' : 'Завершен';
            list.style.display = 'none'
        });

    }

    initFilter() {
        const dropdown = this.filterForm.elements['dropdown-filter-button'];
        const dateButton = this.filterForm.elements['date'];
        const idInput = this.filterForm.elements['id'];

        this.#eventFilterDropdown(dropdown);
        this.#eventFilterDate(dateButton);
        this.#eventFilterId(idInput);

    }

    #eventFilterDate(button) {
        button.addEventListener('click',(event) => {
           const element = event.target.closest('button');
           console.log(element)
           const p = element.querySelector('p');
           console.log(p);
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
           this.#startFilter();
        });
    }
    #eventFilterId(input) {
        input.addEventListener('change', (event) => {
            const element = event.target;

            if (element === this.filterForm.elements['id']) {
                if (element.value === '') {
                    this.params.id = null;
                } else {
                    this.params.id = Number(element.value);
                }
            }
            this.#startFilter();
        });
    }

    #eventFilterDropdown(button) {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList' || mutation.type === 'characterData') {
                    if (button.textContent === 'Все статусы') {
                        this.params.status = null;
                    } else {
                        const status = button.textContent;
                        this.params.status = status === 'Ожидает'? 0 : status === 'Активен' ? 1 : 2;
                    }
                    this.#startFilter();
                    this.#eventListTask.updateScale();
                }
            });
        });

        const config = { childList: true, characterData: true, subtree: true };
        observer.observe(button,config);



    }

    #startFilter() {
        const listArray = this.#conversionToArray();
        const filterListArray = this.#tasks.filter(listArray,this.params);
        this.#render.renderArray(filterListArray);
    }


    #conversionToArray() {
        return Array.from(this.#bd.values()).filter(el => typeof el === 'object');
    }


}

export class EventListTask {
    #bd;
    #tasks;
    #render;
    constructor(bd,tasks,render) {
        this.#bd = bd;
        this.#tasks = tasks;
        this.#render = render;
    }

    initStatusButton() {
        const listHTTP = document.querySelector('.tasks__list');

        listHTTP.addEventListener('click', (event) => {

            const element = event.target;

            if (element.classList[0] === 'item__button' || element.classList[0] === 'item__trash') {
                const itemParent = element.closest('.item');
                const idHTTP = itemParent.querySelector('.item__number');

                const id = Number(idHTTP.textContent.slice(1))

                if (element.classList[0] === 'item__button') {
                    this.#updateStatusButton(id,itemParent,element);
                } else {
                    this.#deleteButton(id,itemParent);
                }

            }
        });

    }

    #updateStatusButton(id,parent,element) {

        const oldModificParent = parent.classList[1];
        const oldModificButton = element.classList[1];
        const flagUpdate = this.#tasks.mark(id);

        if( flagUpdate) {
            const task = this.#bd.get(id);

            const newModific = task.status === 0 ? 'expect' : task.status === 1 ? 'active' : 'completed';
            const newModificParent = `tasks__item_status-${newModific}`;
            const newModificButton = `item__button_status-${newModific}`;

            element.classList.replace(oldModificButton,newModificButton);
            parent.classList.replace(oldModificParent,newModificParent);

            element.textContent = task.status === 0 ? 'Ожидает': task.status === 1 ? 'Активен' : 'Завершен';
            this.updateScale();
        }
    }

    #deleteButton(id,parent) {
        this.#tasks.remove(id);
        parent.remove();
        this.updateScale();
    }

    updateScale() {
        const precent = +this.#tasks.calculationCompeted().toFixed(0);
        this.#render.renderScale(precent);
    }

}