import { useCallback, useEffect, useMemo, useState } from 'react'

import { useLocation, useNavigate, useParams } from 'react-router-dom'

import {
  MdArrowBack,
  MdCheckCircle,
  MdErrorOutline,
  MdOutlinePsychology,
  MdRefresh,
} from 'react-icons/md'
import { getTestBySlug, submitTest } from '../Services/testsApi'

const normalizeTestData = data => {
  if (!data) {
    return {
      test: null,
      questions: [],
    }
  }

  if (Array.isArray(data.questions)) {
    return {
      test: data,
      questions: data.questions,
    }
  }

  if (data.test && Array.isArray(data.test.questions)) {
    return {
      test: data.test,
      questions: data.test.questions,
    }
  }

  if (data.test && Array.isArray(data.questions)) {
    return {
      test: data.test,
      questions: data.questions,
    }
  }

  if (data.data) {
    return normalizeTestData(data.data)
  }

  return {
    test: data.test || data,
    questions: [],
  }
}

const getQuestionId = (question, index) => {
  return question?.id ?? question?.pk ?? index + 1
}

const getQuestionText = question => {
  return (
    question?.text ||
    question?.question_text ||
    question?.title ||
    question?.content ||
    'متن این سؤال ثبت نشده است.'
  )
}

const getErrorMessage = error => {
  return error?.message || 'خطایی رخ داده است. لطفاً دوباره تلاش کنید.'
}

const TestDetail = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [test, setTest] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})

  const [startedAt, setStartedAt] = useState(null)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')

  const fetchTest = useCallback(async () => {
    if (!slug) {
      setError('شناسه آزمون در آدرس صفحه وجود ندارد.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')
      setSubmitError('')

      const data = await getTestBySlug(slug)
      const normalizedData = normalizeTestData(data)

      setTest(normalizedData.test)
      setQuestions(normalizedData.questions)
      setAnswers({})
      setStartedAt(Date.now())
    } catch (requestError) {
      console.error('Error while fetching psychological test:', requestError)

      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    fetchTest()
  }, [fetchTest])

  const questionItems = useMemo(() => {
    return questions.map((question, index) => ({
      ...question,
      frontendId: getQuestionId(question, index),
    }))
  }, [questions])

  const answeredCount = useMemo(() => {
    return questionItems.reduce((count, question) => {
      const key = String(question.frontendId)

      return Object.prototype.hasOwnProperty.call(answers, key) ? count + 1 : count
    }, 0)
  }, [answers, questionItems])

  const totalQuestions = questionItems.length

  const progressPercent = totalQuestions ? Math.round((answeredCount / totalQuestions) * 100) : 0

  const allQuestionsAnswered = totalQuestions > 0 && answeredCount === totalQuestions

  const handleAnswer = (questionId, answer) => {
    const key = String(questionId)

    setAnswers(previousAnswers => ({
      ...previousAnswers,
      [key]: answer,
    }))

    setSubmitError('')
  }

  const scrollToFirstUnanswered = () => {
    const unansweredQuestion = questionItems.find(question => {
      const key = String(question.frontendId)

      return !Object.prototype.hasOwnProperty.call(answers, key)
    })

    if (!unansweredQuestion) {
      return
    }

    document.getElementById(`question-${unansweredQuestion.frontendId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  const handleSubmit = async event => {
    event.preventDefault()

    if (!allQuestionsAnswered) {
      setSubmitError('لطفاً پیش از ثبت نهایی، به تمام سؤال‌ها پاسخ دهید.')
      scrollToFirstUnanswered()
      return
    }

    if (!test?.id) {
      setSubmitError('شناسه آزمون دریافت نشده است و امکان ثبت پاسخ‌ها وجود ندارد.')
      return
    }

    const durationSeconds = startedAt ? Math.round((Date.now() - startedAt) / 1000) : null

    const payload = {
      test_id: test.id,
      duration_seconds: durationSeconds,
      answers: questionItems.map(question => ({
        question_id: question.frontendId,
        answer: answers[String(question.frontendId)],
      })),
    }

    try {
      setSubmitting(true)
      setSubmitError('')

      console.log('PAYLOAD نهایی برای ارسال:', payload)

      const result = await submitTest(payload)

      const resultId = result?.result_id || result?.id || result?.result?.id

      if (resultId) {
        navigate(`/tests/results/${resultId}`, {
          state: {
            result,
            test,
          },
        })

        return
      }

      setSubmitError('نتیجه ثبت شد، اما شناسه نتیجه از سرور دریافت نشد.')
    } catch (error) {
      setSubmitError(error.message || 'ثبت پاسخ‌های تست با مشکل مواجه شد.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1)
      return
    }

    navigate('/tests')
  }

  if (loading) {
    return (
      <main dir="rtl" className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-500" />

          <p className="font-bold text-gray-700">در حال دریافت سؤال‌های آزمون...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main dir="rtl" className="flex min-h-[60vh] items-center justify-center px-4">
        <section className="w-full max-w-xl rounded-3xl border border-red-100 bg-white p-7 text-center shadow-sm">
          <MdErrorOutline className="mx-auto mb-4 text-6xl text-red-400" />

          <h1 className="mb-3 text-xl font-extrabold text-gray-800">
            دریافت آزمون امکان‌پذیر نیست
          </h1>

          <p className="mb-6 leading-8 text-gray-600">{error}</p>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={fetchTest}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-500 px-6 py-3 font-bold text-white transition hover:bg-blue-600"
            >
              <MdRefresh className="text-xl" />
              تلاش مجدد
            </button>

            <button
              type="button"
              onClick={handleBack}
              className="rounded-2xl bg-gray-100 px-6 py-3 font-bold text-gray-700 transition hover:bg-gray-200"
            >
              بازگشت
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (!questionItems.length) {
    return (
      <main dir="rtl" className="flex min-h-[60vh] items-center justify-center px-4">
        <section className="w-full max-w-xl rounded-3xl border border-amber-100 bg-white p-7 text-center shadow-sm">
          <MdOutlinePsychology className="mx-auto mb-4 text-6xl text-amber-400" />

          <h1 className="mb-3 text-xl font-extrabold text-gray-800">
            سؤالی برای این آزمون پیدا نشد
          </h1>

          <p className="mb-6 leading-8 text-gray-600">
            اطلاعات آزمون دریافت شد، اما سؤال‌های آن در پاسخ API وجود ندارند.
          </p>

          <button
            type="button"
            onClick={handleBack}
            className="rounded-2xl bg-blue-500 px-6 py-3 font-bold text-white transition hover:bg-blue-600"
          >
            بازگشت
          </button>
        </section>
      </main>
    )
  }

  return (
    <main dir="rtl" className="min-h-screen bg-gray-50/70 py-8">
      <div className="mx-auto w-full max-w-4xl px-4">
        <section className="mb-6 rounded-[28px] border border-blue-100 bg-white p-6 shadow-sm md:p-8">
          <button
            type="button"
            onClick={handleBack}
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-blue-600"
          >
            <MdArrowBack className="rotate-180 text-xl" />
            بازگشت
          </button>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-blue-100 text-blue-600">
              <MdOutlinePsychology className="text-5xl" />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold leading-10 text-gray-800 md:text-3xl">
                {test?.title || 'آزمون روان‌شناختی'}
              </h1>

              {test?.description && (
                <p className="mt-3 leading-8 text-gray-500">{test.description}</p>
              )}

              {test?.instruction && (
                <div className="mt-4 rounded-2xl bg-blue-50 p-4 text-sm leading-7 text-blue-800">
                  {test.instruction}
                </div>
              )}

              {!test?.instruction && (
                <p className="mt-2 leading-8 text-gray-500">
                  لطفاً پاسخ هر سؤال را بر اساس وضعیت و احساس واقعی خود انتخاب کنید.
                </p>
              )}
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-3 flex items-center justify-between gap-3 text-sm">
              <span className="font-bold text-gray-700">
                {answeredCount} از {totalQuestions} سؤال پاسخ داده شده
              </span>

              <span className="font-extrabold text-blue-600">{progressPercent}٪</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                }}
              />
            </div>
          </div>
        </section>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            {questionItems.map((question, index) => {
              const questionKey = String(question.frontendId)
              const selectedAnswer = answers[questionKey]

              const hasAnswer = Object.prototype.hasOwnProperty.call(answers, questionKey)

              return (
                <fieldset
                  id={`question-${question.frontendId}`}
                  key={question.frontendId}
                  className={`scroll-mt-6 rounded-[28px] border bg-white p-5 shadow-sm transition md:p-7 ${
                    hasAnswer ? 'border-blue-200' : 'border-gray-100'
                  }`}
                >
                  <legend className="sr-only">سؤال {index + 1}</legend>

                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-extrabold ${
                        hasAnswer ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {hasAnswer ? <MdCheckCircle className="text-2xl" /> : index + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="mb-5 text-base font-bold leading-8 text-gray-800 md:text-lg md:leading-9">
                        {getQuestionText(question)}
                      </h2>

                      {question?.help_text && (
                        <p className="mb-4 rounded-2xl bg-gray-50 p-3 text-sm leading-7 text-gray-500">
                          {question.help_text}
                        </p>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          aria-pressed={selectedAnswer === 'yes'}
                          onClick={() => handleAnswer(question.frontendId, 'yes')}
                          className={`rounded-2xl border px-5 py-3.5 font-extrabold transition ${
                            selectedAnswer === 'yes'
                              ? 'border-blue-500 bg-blue-500 text-white shadow-sm'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                        >
                          بله
                        </button>

                        <button
                          type="button"
                          aria-pressed={selectedAnswer === 'no'}
                          onClick={() => handleAnswer(question.frontendId, 'no')}
                          className={`rounded-2xl border px-5 py-3.5 font-extrabold transition ${
                            selectedAnswer === 'no'
                              ? 'border-blue-500 bg-blue-500 text-white shadow-sm'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                        >
                          خیر
                        </button>
                      </div>
                    </div>
                  </div>
                </fieldset>
              )
            })}
          </div>

          {submitError && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-red-700">
              <MdErrorOutline className="mt-1 shrink-0 text-2xl" />

              <p className="leading-7">{submitError}</p>
            </div>
          )}

          <div className="sticky bottom-3 mt-7 rounded-3xl border border-gray-100 bg-white/95 p-4 shadow-lg backdrop-blur">
            <button
              type="submit"
              disabled={!allQuestionsAnswered || submitting}
              className="w-full rounded-2xl bg-blue-500 px-8 py-4 font-extrabold text-white transition enabled:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {submitting
                ? 'در حال ثبت پاسخ‌ها...'
                : allQuestionsAnswered
                  ? 'ثبت پاسخ‌ها و مشاهده نتیجه'
                  : `${totalQuestions - answeredCount} سؤال باقی مانده است`}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}

export default TestDetail
