import type {
  ApiCategory,
  ApiComment,
  ApiCustomer,
  ApiRequestDetail,
  ApiTimelineItem,
  ApiUser
} from '~/types/api'

export const apiUsers: ApiUser[] = [
  { id: 'u-1', name: 'Брунгильда Б.', role: 'Оператор', email: 'b.brungildovna@workflow.ru' },
  { id: 'u-2', name: 'Игорь С.', role: 'Инженер', email: 'i.s@workflow.ru' },
  { id: 'u-3', name: 'Анна П.', role: 'Аналитик', email: 'a.p@workflow.ru' },
  { id: 'u-4', name: 'Мария Д.', role: 'Мобильный инженер', email: 'm.d@workflow.ru' },
  { id: 'u-5', name: 'Артём К.', role: 'Инфраструктура', email: 'a.k@workflow.ru' },
  { id: 'u-6', name: 'Оператор', role: 'Оператор', email: 'operator@workflow.ru' }
]

export const apiCustomers: ApiCustomer[] = [
  { id: 'c-1', name: 'Брунгильда Брунгильдовна', company: 'АО «Вектор»', email: 'b.brungildovna@vector.ru', phone: '+7 (901) 240-11-08' },
  { id: 'c-2', name: 'Марк Левин', company: 'ИП Левин', email: 'mark.levin@mail.ru', phone: '+7 (914) 332-90-21' },
  { id: 'c-3', name: 'Елена Ким', company: 'ООО «Северный свет»', email: 'e.kim@northlight.ru' },
  { id: 'c-4', name: 'Павел Орлов', company: 'ООО «Дельта»', email: 'p.orlov@delta.ru' },
  { id: 'c-5', name: 'Ольга Тан', company: 'ООО «Альфа-Сервис»', email: 'o.tan@alfa-service.ru' },
  { id: 'c-6', name: 'Сергей Ким', company: 'ООО «Торговый дом Юг»', email: 's.kim@tdyug.ru' },
  { id: 'c-7', name: 'Денис Волков', company: 'ООО «Ритм»', email: 'd.volkov@ritm.ru' },
  { id: 'c-8', name: 'Алина Гром', company: 'АО «Прогресс»', email: 'a.grom@progress.ru' },
  { id: 'c-9', name: 'Виктор Лу', company: 'ООО «Меркурий»', email: 'v.lu@mercury.ru' },
  { id: 'c-10', name: 'Ирина Сокол', company: 'ООО «Восход»', email: 'i.sokol@voskhod.ru' },
  { id: 'c-11', name: 'Тимур Асланов', company: 'ООО «Лотос»', email: 't.aslanov@lotos.ru' },
  { id: 'c-12', name: 'Наталья Ри', company: 'АО «Спектр»', email: 'n.ri@spektr.ru' }
]

export const apiCategories: ApiCategory[] = [
  { id: 'cat-1', name: 'Доступ и учётные записи' },
  { id: 'cat-2', name: 'Почтовые сервисы' },
  { id: 'cat-3', name: 'Отчётность' },
  { id: 'cat-4', name: 'Лицензии' },
  { id: 'cat-5', name: 'Производительность' },
  { id: 'cat-6', name: 'Интеграции' },
  { id: 'cat-7', name: 'Мобильное приложение' },
  { id: 'cat-8', name: 'Документы' }
]

export interface SeedRequest {
  id: string
  number: string
  title: string
  description?: string
  status: string
  priority: string
  customer_id?: string | null
  category_id?: string | null
  assignee_id?: string | null
  created_at: string
  updated_at: string
  due_at?: string | null
  sla_progress?: number | null
  tags?: string[]
}

export const seedRequests: SeedRequest[] = [
  { id: '1042', number: '#1042', title: 'Не работает доступ к CRM', description: 'После вчерашнего обновления все сотрудники отдела продаж не могут авторизоваться в CRM: форма принимает пароль, но возвращает ошибку 500. Работа отдела остановлена.', status: 'in-progress', priority: 'high', customer_id: 'c-1', category_id: 'cat-1', assignee_id: 'u-1', created_at: '2026-12-02T08:12:00+10:00', updated_at: '2026-12-02T13:14:00+10:00', due_at: '2026-12-03T18:00:00+10:00', sla_progress: 46, tags: ['CRM', 'Авторизация'] },
  { id: '1041', number: '#1041', title: 'Не приходит письмо с подтверждением', description: 'Пользователь не получает письмо с подтверждением регистрации. Письма нет ни во входящих, ни в спаме.', status: 'waiting', priority: 'normal', customer_id: 'c-2', category_id: 'cat-2', assignee_id: 'u-2', created_at: '2026-12-02T07:40:00+10:00', updated_at: '2026-12-02T12:31:00+10:00', due_at: '2026-12-04T12:00:00+10:00', sla_progress: 28, tags: ['E-mail', 'Регистрация'] },
  { id: '1040', number: '#1040', title: 'Ошибка при формировании отчёта', description: 'При выгрузке отчёта за ноябрь сервис возвращает ошибку 500. Отчёт нужен для планирования бюджета.', status: 'escalated', priority: 'critical', customer_id: 'c-3', category_id: 'cat-3', assignee_id: 'u-3', created_at: '2026-12-01T16:20:00+10:00', updated_at: '2026-12-02T11:55:00+10:00', due_at: '2026-12-02T20:00:00+10:00', sla_progress: 82, tags: ['Отчёты', 'Бюджет'] },
  { id: '1039', number: '#1039', title: 'Нужно продлить лицензию на 12 месяцев', description: 'Заканчивается срок действия лицензии на 25 рабочих мест. Просим выставить счёт на продление.', status: 'new', priority: 'normal', customer_id: 'c-4', category_id: 'cat-4', assignee_id: null, created_at: '2026-12-02T10:05:00+10:00', updated_at: '2026-12-02T10:05:00+10:00', due_at: '2026-12-05T18:00:00+10:00', sla_progress: 12, tags: ['Лицензии', 'Счёт'] },
  { id: '1038', number: '#1038', title: 'Медленно загружается личный кабинет', description: 'Последние два дня личный кабинет открывается более 10 секунд, особенно с 9 до 11 утра.', status: 'in-progress', priority: 'normal', customer_id: 'c-5', category_id: 'cat-5', assignee_id: 'u-2', created_at: '2026-12-01T11:30:00+10:00', updated_at: '2026-12-02T09:48:00+10:00', due_at: '2026-12-04T18:00:00+10:00', sla_progress: 55, tags: ['Производительность', 'ЛК'] },
  { id: '1037', number: '#1037', title: 'Импорт клиентов из Excel завершается ошибкой', description: 'При загрузке файла с 480 клиентами процесс завершается на 60% и выдаёт ошибку в строке 287.', status: 'assigned', priority: 'high', customer_id: 'c-6', category_id: 'cat-6', assignee_id: 'u-3', created_at: '2026-12-02T08:55:00+10:00', updated_at: '2026-12-02T09:30:00+10:00', due_at: '2026-12-03T15:00:00+10:00', sla_progress: 22, tags: ['Импорт', 'Excel'] },
  { id: '1036', number: '#1036', title: 'Не приходят push-уведомления', description: 'После переустановки мобильного приложения перестали приходить push-уведомления о новых заявках.', status: 'assigned', priority: 'low', customer_id: 'c-7', category_id: 'cat-7', assignee_id: 'u-4', created_at: '2026-12-02T09:10:00+10:00', updated_at: '2026-12-02T09:22:00+10:00', due_at: '2026-12-06T12:00:00+10:00', sla_progress: 8, tags: ['Push', 'iOS'] },
  { id: '1035', number: '#1035', title: 'Ошибка 403 при выгрузке документов', description: 'При скачивании документов из карточки клиента появляется ошибка 403. Права на просмотр есть.', status: 'resolved', priority: 'normal', customer_id: 'c-8', category_id: 'cat-8', assignee_id: 'u-2', created_at: '2026-11-30T14:05:00+10:00', updated_at: '2026-12-01T18:20:00+10:00', due_at: '2026-12-02T18:00:00+10:00', sla_progress: 100, tags: ['Документы', 'Права'] },
  { id: '1034', number: '#1034', title: 'Нужна консультация по настройке SLA', description: 'Помогите настроить разные SLA для клиентов из разных тарифных планов.', status: 'closed', priority: 'low', customer_id: 'c-9', category_id: 'cat-5', assignee_id: 'u-4', created_at: '2026-11-28T10:15:00+10:00', updated_at: '2026-11-29T16:40:00+10:00', due_at: '2026-12-01T18:00:00+10:00', sla_progress: 100, tags: ['SLA'] },
  { id: '1033', number: '#1033', title: 'Сбой синхронизации с 1С', description: 'С 6:00 не проходит синхронизация заказов с 1С. В журнале интеграции повторяется ошибка таймаута.', status: 'waiting', priority: 'critical', customer_id: 'c-10', category_id: 'cat-6', assignee_id: 'u-3', created_at: '2026-12-02T06:05:00+10:00', updated_at: '2026-12-02T10:12:00+10:00', due_at: '2026-12-02T16:00:00+10:00', sla_progress: 64, tags: ['1С', 'Синхронизация'] },
  { id: '1032', number: '#1032', title: 'Заявка на добавление новой роли', description: 'Просим добавить роль «Наблюдатель» с доступом только на чтение.', status: 'new', priority: 'low', customer_id: 'c-11', category_id: 'cat-1', assignee_id: null, created_at: '2026-12-01T17:30:00+10:00', updated_at: '2026-12-01T17:30:00+10:00', due_at: '2026-12-08T18:00:00+10:00', sla_progress: 6, tags: ['Роли', 'Права'] },
  { id: '1031', number: '#1031', title: 'Проблема с двухфакторной аутентификацией', description: 'Коды из приложения-аутентификатора не принимаются, пользователь заблокирован.', status: 'new', priority: 'high', customer_id: 'c-12', category_id: 'cat-1', assignee_id: null, created_at: '2026-12-02T11:40:00+10:00', updated_at: '2026-12-02T11:40:00+10:00', due_at: '2026-12-03T12:00:00+10:00', sla_progress: 9, tags: ['2FA', 'Блокировка'] },

  { id: '1030', number: '#1030', title: 'Не открывается раздел «Документы»', description: 'Раздел документов возвращает пустой экран при переходе из меню.', status: 'in-progress', priority: 'normal', customer_id: 'c-1', category_id: 'cat-8', assignee_id: 'u-2', created_at: '2026-12-01T09:15:00+10:00', updated_at: '2026-12-02T08:10:00+10:00', due_at: '2026-12-04T12:00:00+10:00', sla_progress: 38, tags: ['Документы'] },
  { id: '1029', number: '#1029', title: 'Некорректный экспорт в CSV', description: 'В CSV попадают лишние столбцы, разделитель — точка с запятой.', status: 'assigned', priority: 'normal', customer_id: 'c-2', category_id: 'cat-3', assignee_id: 'u-3', created_at: '2026-11-30T12:40:00+10:00', updated_at: '2026-12-01T15:05:00+10:00', due_at: '2026-12-05T18:00:00+10:00', sla_progress: 44, tags: ['CSV'] },
  { id: '1028', number: '#1028', title: 'Требуется доступ к новой базе', description: 'Новому сотруднику нужен доступ к базе клиентов и справочнику.', status: 'resolved', priority: 'low', customer_id: 'c-3', category_id: 'cat-1', assignee_id: 'u-1', created_at: '2026-11-29T10:00:00+10:00', updated_at: '2026-11-30T11:20:00+10:00', due_at: '2026-12-02T12:00:00+10:00', sla_progress: 100, tags: ['Доступ'] },
  { id: '1027', number: '#1027', title: 'Ошибка при оплате лицензии', description: 'Платёж отклоняется, хотя карта действующая.', status: 'escalated', priority: 'high', customer_id: 'c-4', category_id: 'cat-4', assignee_id: 'u-1', created_at: '2026-11-30T15:30:00+10:00', updated_at: '2026-12-02T07:45:00+10:00', due_at: '2026-12-02T18:00:00+10:00', sla_progress: 76, tags: ['Оплата'] },
  { id: '1026', number: '#1026', title: 'Медленная выгрузка отчётов', description: 'Отчёт за квартал формируется более 5 минут.', status: 'waiting', priority: 'normal', customer_id: 'c-5', category_id: 'cat-3', assignee_id: 'u-3', created_at: '2026-12-01T13:20:00+10:00', updated_at: '2026-12-02T06:30:00+10:00', due_at: '2026-12-05T18:00:00+10:00', sla_progress: 51, tags: ['Отчёты'] },
  { id: '1025', number: '#1025', title: 'Не приходит SMS с кодом', description: 'Код подтверждения не приходит на номер клиента.', status: 'closed', priority: 'normal', customer_id: 'c-6', category_id: 'cat-2', assignee_id: 'u-4', created_at: '2026-11-27T09:00:00+10:00', updated_at: '2026-11-28T10:15:00+10:00', due_at: '2026-11-29T18:00:00+10:00', sla_progress: 100, tags: ['SMS'] },
  { id: '1024', number: '#1024', title: 'Нужен доступ к аналитике', description: 'Просим включить роль аналитика для двух сотрудников.', status: 'new', priority: 'low', customer_id: 'c-7', category_id: 'cat-1', assignee_id: null, created_at: '2026-12-02T12:20:00+10:00', updated_at: '2026-12-02T12:20:00+10:00', due_at: '2026-12-09T18:00:00+10:00', sla_progress: 4, tags: ['Роли'] },
  { id: '1023', number: '#1023', title: 'Ошибка синхронизации календаря', description: 'Встречи не появляются в календаре после создания.', status: 'in-progress', priority: 'high', customer_id: 'c-8', category_id: 'cat-6', assignee_id: 'u-2', created_at: '2026-12-01T08:00:00+10:00', updated_at: '2026-12-02T09:05:00+10:00', due_at: '2026-12-03T18:00:00+10:00', sla_progress: 41, tags: ['Календарь'] },
  { id: '1022', number: '#1022', title: 'Проблема с загрузкой аватара', description: 'Аватар не сохраняется, после загрузки показывается ошибка.', status: 'assigned', priority: 'low', customer_id: 'c-9', category_id: 'cat-7', assignee_id: 'u-4', created_at: '2026-12-01T16:45:00+10:00', updated_at: '2026-12-01T17:10:00+10:00', due_at: '2026-12-07T12:00:00+10:00', sla_progress: 15, tags: ['Аватар'] },
  { id: '1021', number: '#1021', title: 'Недоступен раздел «Тарифы»', description: 'При открытии тарифов — белый экран.', status: 'resolved', priority: 'normal', customer_id: 'c-10', category_id: 'cat-4', assignee_id: 'u-1', created_at: '2026-11-28T14:10:00+10:00', updated_at: '2026-11-30T09:00:00+10:00', due_at: '2026-12-01T18:00:00+10:00', sla_progress: 100, tags: ['Тарифы'] },

  {
    id: '1020',
    number: '#1020',
    title: 'Обращение без дополнительных данных',
    status: 'new',
    priority: 'normal',
    created_at: '2026-12-01T10:00:00+10:00',
    updated_at: '2026-12-01T10:00:00+10:00'
  }
]

function buildTimeline(request: SeedRequest): ApiTimelineItem[] {
  const base: ApiTimelineItem[] = [
    { id: `${request.id}-t1`, type: 'created', title: 'Заявка создана', description: 'Через форму поддержки', author: 'Клиент', created_at: request.created_at }
  ]
  if (request.assignee_id) {
    base.push({ id: `${request.id}-t2`, type: 'assigned', title: 'Назначен исполнитель', author: 'Оператор', created_at: request.updated_at })
  }
  if (request.status === 'resolved' || request.status === 'closed') {
    base.push({ id: `${request.id}-t3`, type: 'resolved', title: 'Заявка решена', author: 'Исполнитель', created_at: request.updated_at })
  }
  if (request.status === 'escalated') {
    base.push({ id: `${request.id}-t4`, type: 'escalated', title: 'Заявка эскалирована', author: 'Оператор', created_at: request.updated_at })
  }
  return base
}

function buildComments(request: SeedRequest): ApiComment[] {
  if (!request.id || Number(request.id) % 3 === 0) return []
  return [
    {
      id: `${request.id}-c1`,
      author: 'Оператор',
      body: 'Заявка принята в работу, уточняем детали.',
      created_at: request.created_at
    }
  ]
}

export function buildRequestDetail(request: SeedRequest): ApiRequestDetail {
  return {
    ...request,
    timeline: buildTimeline(request),
    comments: buildComments(request)
  }
}
