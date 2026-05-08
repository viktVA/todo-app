import {formatDate} from "./utils/formatDate.js";

export class RenderListTask {

    add(task) {
        const tasksHTTP = document.querySelector('.tasks__list');
        this.renderTask(tasksHTTP,task);

    }

    renderArray(listTask) {
        if (!Array.isArray(listTask)) {
            throw new Error('RenderListTask error: ошибка в рендеринге списка, список не массив');
        }
        if (listTask.filter(el => typeof el !== 'object' || el === null).length > 0) {
            throw new Error('RenderListTask error: ошибка в рендеринге списка, задачи не объект');
        }
        const tasksHTTP = document.querySelector('.tasks__list');
        const filterHTTP = document.createElement('div');
        filterHTTP.classList = 'tasks__filter';
        for (const task of listTask) {
            this.renderTask(filterHTTP,task);
        }

        tasksHTTP.innerHTML = filterHTTP.innerHTML;

    }

    renderTask(div,task) {
        if (typeof task !== 'object' || task === null) {
            throw new Error('RenderListTask error: ошибка в рендере задачи, задача не объект');
        }
        let {id, text, status, date} = task;

        if (!(id && text && status !== undefined && date) ) {
            throw new Error('RenderListTask error: ошибка в рендере задачи, у задачи недостаточно данных');
        }

        const itemHTTP = document.createElement('div');

        const modific = status === 0 ? 'expect' : status === 1 ? 'active' : 'completed';
        itemHTTP.classList = `tasks__item tasks__item_status-${modific} item`;

        itemHTTP.innerHTML = `
            <div class="item__header">
                <div class="item__number">#${id}</div>
                <div class="item__date">${formatDate(date)}</div>
            </div>
            <div class="item__title">${text}</div>
            <div class="item__footer">
                <button type="button" class="item__button item__button_status-${modific}">${status === 0 ? 'Ожидает': status === 1 ? 'Активен' : 'Завершен'}</button>
                <button type="button" class="item__trash">Удалить</button>
            </div>
            
        
        `;

        div.prepend(itemHTTP);
    }

    renderScale(precent) {
        const scale = document.querySelector('.scale');
        const children = Array.from(scale.children);

        const [precentChild, progressChild] = children;

        precentChild.textContent = `${precent}%`;
        progressChild.style.width = `${precent}%`;

    }
}