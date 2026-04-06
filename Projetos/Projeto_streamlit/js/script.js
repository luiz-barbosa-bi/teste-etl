// Função para mostrar mensagens de forma mais elegante
function showMessage(message, type = 'error') {
    const messageArea = document.getElementById('loginMessage');
    messageArea.textContent = message;
    messageArea.className = `message-area ${type}`;
    messageArea.style.display = 'block';
    
    // Auto-hide para mensagens de sucesso
    if (type === 'success') {
        setTimeout(() => {
            messageArea.style.display = 'none';
        }, 3000);
    }
}

// Função para adicionar/remover estado de loading
function setLoadingState(isLoading) {
    const button = document.querySelector('.login-button');
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Função para adicionar efeitos visuais aos inputs
function addInputEffects() {
    const inputs = document.querySelectorAll('.form-input');
    
    inputs.forEach(input => {
        // Efeito de foco
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
        
        // Validação em tempo real
        input.addEventListener('input', function() {
            if (this.value.trim() !== '') {
                this.style.borderColor = 'var(--success-color)';
            } else {
                this.style.borderColor = 'var(--border-color)';
            }
        });
    });
}

// Event listener para o formulário de login
document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("login__username").value.trim();
    const password = document.getElementById("login__password").value.trim();

    // Esconder mensagens anteriores
    document.getElementById('loginMessage').style.display = 'none';

    // Validação dos campos
    if (!username || !password) {
        showMessage("Por favor, preencha todos os campos.", 'error');
        return;
    }

    // Adicionar estado de loading
    setLoadingState(true);

    // Preparar dados para envio
    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", password);

    // Enviar requisição
    fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log("Resposta do servidor:", data);
        
        if (data.status === "success") {
            showMessage(data.message || "Login realizado com sucesso!", 'success');
            
            // Adicionar efeito de sucesso antes do redirecionamento
            const card = document.querySelector('.login-card');
            card.style.transform = 'scale(1.05)';
            card.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
            
            setTimeout(() => {
                window.location.href = "/home";
            }, 1500);
        } else {
            showMessage(data.message || "Credenciais inválidas. Tente novamente.", 'error');
        }
    })
    .catch(error => {
        console.error("Erro:", error);
        showMessage("Ocorreu um erro ao fazer login. Verifique sua conexão e tente novamente.", 'error');
    })
    .finally(() => {
        setLoadingState(false);
    });
});

// Pop-up functionality
document.addEventListener('DOMContentLoaded', function() {
    // Adicionar efeitos aos inputs
    addInputEffects();
    
    // Selecionar elementos do pop-up
    const popupButton = document.getElementById('popupButton');
    const popup = document.getElementById('popup');
    const closePopup = document.getElementById('closePopup');

    // Abrir pop-up com animação
    popupButton.addEventListener('click', function() {
        popup.style.display = 'block';
        // Adicionar efeito de entrada
        setTimeout(() => {
            popup.style.opacity = '1';
        }, 10);
    });

    // Fechar pop-up
    function closePopupFunction() {
        popup.style.opacity = '0';
        setTimeout(() => {
            popup.style.display = 'none';
        }, 300);
    }

    closePopup.addEventListener('click', closePopupFunction);

    // Fechar ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target === popup) {
            closePopupFunction();
        }
    });

    // Fechar com ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && popup.style.display === 'block') {
            closePopupFunction();
        }
    });

    // Adicionar efeito de hover ao botão do pop-up
    popupButton.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1) rotate(5deg)';
    });

    popupButton.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1) rotate(0deg)';
    });

    // Adicionar efeito de entrada aos elementos da página
    const elements = document.querySelectorAll('.login-header, .login-card, .login-footer');
    elements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'all 0.6s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, index * 200);
    });


});

// Adicionar efeito de parallax sutil ao fundo
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('body::before');
    if (parallax) {
        const speed = scrolled * 0.5;
        parallax.style.transform = `translateY(${speed}px)`;
    }
});

// Adicionar efeito de vibração para campos inválidos
function shakeElement(element) {
    element.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        element.style.animation = '';
    }, 500);
}

// CSS para animação de shake (adicionado dinamicamente)
const shakeCSS = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
}
`;

const style = document.createElement('style');
style.textContent = shakeCSS;
document.head.appendChild(style);