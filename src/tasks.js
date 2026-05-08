//Добавление, удаление, изменение задачи, фильтрация

export class Task{
    #listTask;
    constructor(map) {
        this.#listTask = map;

    }

    add(task) {


        if (typeof task !== 'object' || Array.isArray(task) || task === null) {
            throw new Error('Task error: ошибка в добавлении, задача не объект');
        }
        if (task.text === undefined || task.status === undefined) {
            throw new Error('Task error: ошибка в добавлении, у задачи нет необходимых данных');
        }

        if(typeof task.text !== 'string' || typeof task.status !== 'number' || (task.status < 0 && task.status > 2)) {
            throw new Error('Task error: ошибка в добавлении, у задачи данные не того формата');
        }

        const id = this.#listTask.get('lastId') + 1;
        const date = Date.now();
        const taskObject = {
            'id': id,
            'text': task.text,
            'status': task.status,
            'date': date
        }

        this.#listTask.set(id, taskObject);
        this.#listTask.set('lastId',id);
    }

    remove(id) {
        if (typeof id !== 'number' || id <= 0  ) {
            throw new Error('Task error: ошибка в удалении, id задачи неправильного формата');
        }

        if (!this.#findTask(id)) {
            throw new Error('Task error: ошибка в удалении, такой задачи нет');
        }

        this.#listTask.delete(id);

        if (this.#listTask.size === 1) {
            this.#listTask.set('lastId', 0);
        }
    }

    mark(id) {
        if (typeof id !== 'number' || id < 0  ) {
            throw new Error('Task error: ошибка в изменении, id задачи неправильного формата');
        }

        if (!this.#findTask(id)) {
            throw new Error('Task error: ошибка в изменении, такой задачи нет');
        }


        const task = this.#listTask.get(id);

        if (task.status === 2) {
            return false;
        }
        task.status = task.status === 0 ? 1 : 2;
        this.#listTask.set(id, task);

        return true;

    }
    // params = {'status': 0 || 1 || 2  , 'id': id, date: true || false }

    filter(arrayTask, params) {
        if (!Array.isArray(arrayTask)) {
            throw new Error('Task error: ошибка в фильтрации, список задач не массив');
        }

        if (typeof params !== 'object' || params === null) {
            throw new Error('Task error: ошибка в фильтрации, неправильный формат параметров');
        }
        if (params.status === undefined || params.id === undefined || params.date === undefined) {
            throw new Error('Task error: ошибка в фильтрации, недостаточно полей в параметрах');
        }
        if (params.status === null && params.id === null && params.date === null) {
            return arrayTask;
        }
        const copyArray = [...arrayTask];

        if (params.date !== null) {
            if (params.date) {
                copyArray.sort((a, b) => b.date - a.date);
            } else {
                copyArray.sort((a, b) => a.date - b.date);
            }
            if (params.id === null && params.status === null) {
                return copyArray;
            }
        }
        const filterArrayTask = copyArray.filter((task) => {
            if (params.status === null || task.status === params.status ) {
                if (params.id === null || task.id === params.id) {
                    return true;
                }
            }
            return false;
        });

        return filterArrayTask;

    }

    calculationCompeted() {
        const arrayList = Array.from(this.#listTask.values())
        const completedList = arrayList.filter(el => typeof el === 'object' && el.status === 2);
        const precent = (arrayList.length - 1 === 0) ? 0 : (completedList.length / (arrayList.length - 1)) * 100;
        return precent;
    }

    #findTask(id) {
        return this.#listTask.has(id);
    }
}

