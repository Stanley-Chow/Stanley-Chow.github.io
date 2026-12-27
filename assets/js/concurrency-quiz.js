(() => {
  'use strict';

  function setupQuiz(quiz) {
    const questions = [...quiz.querySelectorAll('[data-quiz-question]')];
    const next = quiz.querySelector('[data-quiz-next]');
    const result = quiz.querySelector('[data-quiz-result]');
    const review = result.querySelector('.quiz-review');
    const score = result.querySelector('.quiz-prompt');
    const attempts = [];

    function showQuestion(index) {
      questions.forEach((question, i) => { question.hidden = i !== index; });
      next.hidden = true;
      next.textContent = index === questions.length - 1 ? 'See results →' : 'Next question →';
      questions[index].querySelector('.quiz-prompt').focus();
    }

    function answer(question, chosen) {
      if (question.hasAttribute('data-answered')) return;
      question.setAttribute('data-answered', '');
      const correct = question.querySelector('[data-correct]');
      const isRight = chosen === correct;
      const buttons = [...question.querySelectorAll('.quiz-option')];
      const feedback = question.querySelector('.quiz-feedback');
      const reasons = question.querySelectorAll('.quiz-key p span');
      const letter = correct.querySelector('.quiz-letter').textContent;
      const why = option => reasons[buttons.indexOf(option)].textContent;
      const note = document.createElement('strong');
      note.textContent = isRight ? 'Correct. ' : letter + ' is correct. ';
      if (!isRight) feedback.append('You chose ' + chosen.querySelector('.quiz-letter').textContent + '. ' + why(chosen) + ' ');
      feedback.append(note, why(correct));
      feedback.classList.toggle('quiz-miss', !isRight);
      chosen.classList.add('quiz-picked');
      buttons.forEach(button => {
        button.setAttribute('aria-disabled', 'true');
        button.tabIndex = button === chosen ? 0 : -1;
      });

      attempts.push(isRight);
      const item = document.createElement('details');
      const prompt = document.createElement('summary');
      prompt.textContent = question.querySelector('.quiz-prompt').textContent;
      const response = document.createElement('p');
      response.textContent = 'You chose ' + chosen.querySelector('.quiz-letter').textContent + '. ';
      if (!isRight) response.append(why(chosen) + ' ');
      const solution = document.createElement('p');
      const key = document.createElement('strong');
      key.textContent = letter + '. ' + correct.querySelector('.quiz-label').textContent;
      solution.append(key, ' ' + why(correct));
      item.append(prompt, response, solution);
      item.classList.toggle('quiz-miss', !isRight);
      review.append(item);

      next.hidden = false;
      next.scrollIntoView({block: 'nearest'});
    }

    // The static list and answer key remain usable if scripts are disabled.
    questions.forEach((question, index) => {
      question.querySelectorAll('.quiz-choices li').forEach(li => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-option';
        if (li.hasAttribute('data-correct')) button.setAttribute('data-correct', '');
        li.removeAttribute('data-correct');
        button.append(...li.childNodes);
        li.append(button);
        button.addEventListener('click', () => answer(question, button));
      });
      question.querySelector('.quiz-key').hidden = true;
      question.hidden = index !== 0;
    });

    next.addEventListener('click', () => {
      if (attempts.length < questions.length) {
        showQuestion(attempts.length);
        return;
      }
      questions.forEach(question => { question.hidden = true; });
      next.hidden = true;
      score.textContent = attempts.filter(Boolean).length + ' of ' + questions.length + ' correct';
      result.hidden = false;
      score.focus();
    });

    result.querySelector('[data-quiz-retry]').addEventListener('click', () => {
      result.hidden = true;
      attempts.length = 0;
      review.replaceChildren();
      questions.forEach(question => {
        question.removeAttribute('data-answered');
        question.querySelector('.quiz-feedback').replaceChildren();
        question.querySelectorAll('.quiz-option').forEach(button => {
          button.removeAttribute('aria-disabled');
          button.removeAttribute('tabindex');
          button.classList.remove('quiz-picked');
        });
      });
      showQuestion(0);
    });
  }

  document.querySelectorAll('.lesson-quiz').forEach(setupQuiz);
})();
