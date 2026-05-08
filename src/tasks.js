export class Task {
  //Работа со списком задач - внутренняя логика

  #bd;

  constructor(map) {
    this.#bd = map;
  }

  add(task) {
    //Добавление задачи в бд

    if (typeof task !== 'object' || Array.isArray(task) || task === null) {
      throw new Error('Task error: ошибка в добавлении, задача не объект');
    }
    if (task.text === undefined || task.status === undefined) {
      throw new Error('Task error: ошибка в добавлении, у задачи нет необходимых данных');
    }

    if (
      typeof task.text !== 'string' ||
      typeof task.status !== 'number' ||
      (task.status < 0 && task.status > 2)
    ) {
      throw new Error('Task error: ошибка в добавлении, у задачи данные не того формата');
    }

    const id = this.#bd.get('lastId') + 1;
    const date = Date.now();
    const taskObject = {
      id: id,
      text: task.text,
      status: task.status,
      date: date,
    };

    this.#bd.set(id, taskObject);
    this.#bd.set('lastId', id);
  }

  remove(id) {
    //Удаление задачи из бд

    if (typeof id !== 'number' || id <= 0) {
      throw new Error('Task error: ошибка в удалении, id задачи неправильного формата');
    }
    if (!this.#findTask(id)) {
      throw new Error('Task error: ошибка в удалении, такой задачи нет');
    }

    this.#bd.delete(id);
    if (this.#bd.size === 1) {
      this.#bd.set('lastId', 0);
    }
  }

  mark(id) {
    //Обновление статуса задачи в бд

    if (typeof id !== 'number' || id < 0) {
      throw new Error('Task error: ошибка в изменении, id задачи неправильного формата');
    }
    if (!this.#findTask(id)) {
      throw new Error('Task error: ошибка в изменении, такой задачи нет');
    }

    const task = this.#bd.get(id);
    if (task.status === 2) {
      return false;
    }
    task.status = task.status === 0 ? 1 : 2;
    this.#bd.set(id, task);
    return true;
  }

  filter(arrayTask, params) {
    // Функция для фильтрации массива задач по свойствам объекта params
    // Структура params: {'status': null || 0 || 1 || 2, 'id': null || id, 'date': null || true || false}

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

    return copyArray.filter((task) => {
      if (params.status === null || task.status === params.status) {
        if (params.id === null || task.id === params.id) {
          return true;
        }
      }
      return false;
    });
  }

  calculationCompeted() {
    //Расчет процента завершенных задач

    const arrayList = Array.from(this.#bd.values());
    const completedList = arrayList.filter((el) => typeof el === 'object' && el.status === 2);
    return arrayList.length - 1 === 0 ? 0 : (completedList.length / (arrayList.length - 1)) * 100;
  }

  #findTask(id) {
    //Поиск задачи по id
    return this.#bd.has(id);
  }
}
