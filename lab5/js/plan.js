class EveningPlan {
    constructor(nickname, activity, date, note) {
        this.nickname = nickname;
        this.activity = activity;
        this.date = date;
        this.note = note;
    }

    printToConsole() {
        console.log([
            'План на вечер',
            'Имя: ' + this.nickname,
            'Занятие: ' + this.activity,
            'Дата: ' + this.date,
            'Заметка: ' + (this.note || '—')
        ].join('\n'));
    }
}

const planForm = document.querySelector('.plan-form');
const planFields = Array.from(planForm.querySelectorAll('input, select, textarea'));
const submitButton = planForm.querySelector('button[type="submit"]');
const planStatus = planForm.querySelector('.plan-form__status');

function validateField(field) {
    const value = field.value.trim();
    let error = '';

    if (field.validity.badInput) {
        error = 'Введите корректную дату.';
    } else if (field.required && !value) {
        if (field.name === 'nickname') error = 'Введите имя.';
        if (field.name === 'activity') error = 'Выберите занятие.';
        if (field.name === 'date') error = 'Укажите дату.';
    } else if (field.maxLength >= 0 && field.value.length > field.maxLength) {
        error = 'Максимум ' + field.maxLength + ' символов.';
    }

    field.setAttribute('aria-invalid', String(Boolean(error)));
    const hint = document.getElementById(field.id + '-hint');
    hint.textContent = error || (field.name === 'note' ? field.value.length + ' из ' + field.maxLength + ' символов.' : '');
    return !error;
}

function checkEditedField(event) {
    if (planFields.includes(event.target)) validateField(event.target);
}

planForm.addEventListener('input', checkEditedField);
planForm.addEventListener('change', checkEditedField);

planForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    planStatus.className = 'plan-form__status';
    const invalidFields = planFields.filter(field => !validateField(field));
    if (invalidFields.length) {
        planStatus.textContent = 'Проверьте выделенные поля.';
        planStatus.classList.add('plan-form__status--error');
        invalidFields[0].focus();
        return;
    }

    const fields = new FormData(planForm);
    const plan = new EveningPlan(
        fields.get('nickname').trim(),
        fields.get('activity'),
        fields.get('date'),
        fields.get('note').trim()
    );
    plan.printToConsole();

    submitButton.disabled = true;
    planFields.forEach(field => { field.disabled = true; });
    planStatus.textContent = 'Отправляем план…';

    try {
        const response = await fetch(planForm.action, {
            method: 'POST',
            body: JSON.stringify(plan),
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) throw new Error('HTTP ' + response.status);
        const result = await response.json();
        if (!result || typeof result.message !== 'string' || !result.message.trim()) {
            throw new Error('Сервер не подтвердил приём плана.');
        }

        planStatus.classList.add('plan-form__status--success');
        planStatus.textContent = result.message;
        planForm.reset();
        planFields.forEach(field => field.removeAttribute('aria-invalid'));
        document.getElementById('note-hint').textContent = 'До 500 символов.';
    } catch (error) {
        planStatus.classList.add('plan-form__status--error');
        planStatus.textContent = 'Не удалось отправить план. ' + error.message;
    } finally {
        submitButton.disabled = false;
        planFields.forEach(field => { field.disabled = false; });
    }
});
