document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const questions = document.querySelectorAll('.question');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const scoreDisplay = document.getElementById('score');
    
    // Quiz State
    let currentQuestionIndex = 0;
    let score = 0;
    const totalQuestions = questions.length;
    
    // Initialize quiz
    showQuestion(currentQuestionIndex);
    updateNavigation();
    
    // Event Listeners
    document.querySelectorAll('.option').forEach(option => {
        option.addEventListener('click', handleOptionClick);
    });
    
    prevBtn.addEventListener('click', goToPreviousQuestion);
    nextBtn.addEventListener('click', goToNextQuestion);
    
    // Functions
    function showQuestion(index) {
        questions.forEach((question, i) => {
            question.classList.toggle('active', i === index);
        });
    }
    
    function handleOptionClick(e) {
        const selectedOption = e.target;
        const questionDiv = selectedOption.closest('.question');
        const feedbackDiv = questionDiv.querySelector('.feedback');
        const options = questionDiv.querySelectorAll('.option');
        
        // Disable all options in this question
        options.forEach(option => {
            option.disabled = true;
        });
        
        // Check if answer is correct
        const isCorrect = selectedOption.dataset.correct === 'true';
        
        if (isCorrect) {
            selectedOption.classList.add('correct');
            feedbackDiv.textContent = '✓ Correct!';
            feedbackDiv.classList.add('correct');
            feedbackDiv.classList.remove('incorrect');
            score++;
            scoreDisplay.textContent = score;
        } else {
            selectedOption.classList.add('incorrect');
            feedbackDiv.textContent = '✗ Incorrect!';
            feedbackDiv.classList.add('incorrect');
            feedbackDiv.classList.remove('correct');
            
            // Highlight the correct answer
            const correctOption = questionDiv.querySelector('[data-correct="true"]');
            correctOption.classList.add('correct');
        }
        
        // Enable next button if not already enabled
        if (currentQuestionIndex < totalQuestions - 1 && nextBtn.disabled) {
            nextBtn.disabled = false;
        }
    }
    
    function goToNextQuestion() {
        if (currentQuestionIndex < totalQuestions - 1) {
            currentQuestionIndex++;
            showQuestion(currentQuestionIndex);
            updateNavigation();
        }
    }
    
    function goToPreviousQuestion() {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            showQuestion(currentQuestionIndex);
            updateNavigation();
        }
    }
    
    function updateNavigation() {
        // Update previous button
        prevBtn.disabled = currentQuestionIndex === 0;
        
        // Update next button
        if (currentQuestionIndex === totalQuestions - 1) {
            nextBtn.textContent = 'Finish';
            nextBtn.addEventListener('click', showResults, { once: true });
        } else {
            nextBtn.textContent = 'Next';
            nextBtn.removeEventListener('click', showResults);
            
            // Disable next button if current question hasn't been answered
            const currentQuestion = questions[currentQuestionIndex];
            const options = currentQuestion.querySelectorAll('.option');
            const answered = Array.from(options).some(opt => opt.disabled);
            nextBtn.disabled = !answered;
        }
    }
    
    function showResults() {
        const percentage = Math.round((score / totalQuestions) * 100);
        let message;
        
        if (percentage >= 80) {
            message = `Excellent! You scored ${score}/${totalQuestions} (${percentage}%) - Flowchart Master!`;
        } else if (percentage >= 60) {
            message = `Good job! You scored ${score}/${totalQuestions} (${percentage}%) - Keep practicing!`;
        } else {
            message = `You scored ${score}/${totalQuestions} (${percentage}%) - Review flowchart symbols and try again!`;
        }
        
        // Replace quiz with results
        document.querySelector('.quiz-body').innerHTML = `
            <div class="results">
                <h2>Quiz Completed!</h2>
                <p>${message}</p>
                <button id="restart-btn">Restart Quiz</button>
            </div>
        `;
        
        document.getElementById('restart-btn').addEventListener('click', restartQuiz);
    }
    
    function restartQuiz() {
        // Reset quiz state
        currentQuestionIndex = 0;
        score = 0;
        scoreDisplay.textContent = score;
        
        // Reset all questions
        questions.forEach(question => {
            const options = question.querySelectorAll('.option');
            const feedback = question.querySelector('.feedback');
            
            options.forEach(option => {
                option.disabled = false;
                option.classList.remove('correct', 'incorrect');
            });
            
            feedback.textContent = '';
            feedback.className = 'feedback';
        });
        
        // Restore quiz body
        document.querySelector('.quiz-body').innerHTML = `
            ${Array.from(questions).map(q => q.outerHTML).join('')}
        `;
        
        // Reattach event listeners
        document.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', handleOptionClick);
        });
        
        showQuestion(currentQuestionIndex);
        updateNavigation();
    }
});
// In script.js - Add these question categories
const questionBank = {
    beginner: [
        {
            question: "Which symbol starts and ends a flowchart?",
            image: "oval.png",
            options: ["Rectangle", "Oval", "Diamond", "Arrow"],
            answer: 1
        },
        // Add 9 more beginner questions...
    ],
    intermediate: [
        {
            question: "What does this flawed flowchart segment demonstrate?",
            image: "flowchart-examples/error-case.png",
            options: ["Missing arrows", "Infinite loop", "Undefined process", "No start point"],
            answer: 1
        },
        // Add 9 more intermediate questions...
    ],
    advanced: [
        {
            question: "In BPMN, which symbol would replace a standard flowchart's parallelogram?",
            options: ["Data Object", "Data Input/Output", "Gateway", "Event"],
            answer: 1
        },
        // Add 9 more advanced questions...
    ]
};

// New function to dynamically generate questions
function buildQuiz() {
    const quizBody = document.querySelector('.quiz-body');
    quizBody.innerHTML = '';
    
    let questionCount = 1;
    
    for (const [difficulty, questions] of Object.entries(questionBank)) {
        questions.forEach((q, i) => {
            const questionDiv = document.createElement('div');
            questionDiv.className = `question ${questionCount === 1 ? 'active' : ''}`;
            questionDiv.dataset.question = questionCount;
            questionDiv.dataset.difficulty = difficulty;
            
            let imageHTML = '';
            if (q.image) {
                imageHTML = `<img src="assets/${q.image}" class="${q.image.includes('examples') ? 'flowchart-img' : 'symbol-img'}">`;
            }
            
            questionDiv.innerHTML = `
                <h2>${questionCount}. ${q.question}</h2>
                ${imageHTML}
                <div class="options">
                    ${q.options.map((opt, j) => 
                        `<button class="option" data-correct="${j === q.answer}">${opt}</button>`
                    ).join('')}
                </div>
                <div class="feedback"></div>
            `;
            
            quizBody.appendChild(questionDiv);
            questionCount++;
        });
    }
    
    // Reattach event listeners
    document.querySelectorAll('.option').forEach(opt => {
        opt.addEventListener('click', handleOptionClick);
    });
}

// Initialize with dynamic questions
document.addEventListener('DOMContentLoaded', () => {
    buildQuiz();
    // Rest of your existing initialization code...
});
