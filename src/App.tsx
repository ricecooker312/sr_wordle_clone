import { useEffect, useState } from 'react'
import './App.css'

import possibleAnswers from '../public/possibleAnswers.txt?raw'
import possibleGuesses from '../public/possibleGuesses.txt?raw'

const App = () => {
    const [wordToGuess, setWordToGuess] = useState("")
    const [word, setWord] = useState(["", "", "", "", "", ""])
    const [focusId, setFocusId] = useState(0)
    const [solved, setSolved] = useState(false)
    const [lost, setLost] = useState(false)

    const isLetter = (char: string) => /^[a-z]$/i.test(char)

    useEffect(() => {
        const possibleAnswerArray = possibleAnswers.split(/\r?\n/).map(word => word.trim()).filter(Boolean)

        const randomIndex = Math.floor(Math.random() * possibleAnswerArray.length)
        setWordToGuess(possibleAnswerArray[randomIndex].toUpperCase())
    }, [])

    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.repeat) return
            if (solved) return
            if (lost) return
            if (isLetter(e.key)) {
                setWord(word.map((prevWord, i) => (
                    i === focusId ? prevWord.length === 5 ? prevWord : prevWord + e.key : prevWord
                )))

                const filledInWord = document.getElementById(`word-box-${focusId}-${word[focusId].length}`)
                filledInWord?.classList.add('filledIn')
            } else if (e.key === 'Backspace') {
                setWord(word.map((prevWord, i) => (
                    i === focusId ? prevWord.slice(0, -1) : prevWord
                )))

                const filledInWord = document.getElementById(`word-box-${focusId}-${word[focusId].length - 1}`)
                filledInWord?.classList.remove('filledIn')
            } else if (e.key === 'Enter') {
                const guessedWord = word[focusId]

                const realWordArray = possibleGuesses.split(/\r?\n/).map(word => word.trim()).filter(Boolean).map(word => word.toUpperCase())
                if (realWordArray.includes(guessedWord.toUpperCase()) === false) {
                    alert("Not a real word")
                    return
                }

                if (guessedWord.length === 5) {
                    const wordBoxes = document.getElementsByClassName(`word-box-${focusId}`)
                    setFocusId(prevFocusId => prevFocusId + 1)

                    const colors: string[] = []
                    const guessedLetters: string[] = [...wordToGuess.toUpperCase()]
                    
                    for (let i = 0; i < 5; i++) {
                        if (guessedWord[i].toUpperCase() === wordToGuess[i].toUpperCase()) {
                            colors.push('green')
                            guessedLetters[i] = '-1'
                        } else {
                            colors.push('gray')
                        }
                    }

                    for (let i = 0; i < 5; i++) {
                        const gWord = guessedWord[i].toUpperCase()

                        if (colors[i] === 'gray') {
                            if (guessedLetters.includes(gWord) && guessedLetters[i] !== gWord[i]) {
                                colors[i] = 'yellow'
                                guessedLetters[wordToGuess.indexOf(gWord)] = '-1'
                            }
                        }
                    }

                    let i = 0

                    const colorLetters = () => {
                        setTimeout(() => {
                            wordBoxes[i].classList.remove('filledIn')
                            wordBoxes[i].classList.add(`${colors[i]}`)

                            i++

                            if (i < 5) {
                                colorLetters()
                            }
                        }, (i === 0 ? 80 : 400))

                        setTimeout(() => {
                            if (wordToGuess.toUpperCase() === guessedWord.toUpperCase()) {
                                setSolved(true)
                            } else if (wordToGuess.toUpperCase() !== guessedWord.toUpperCase() && focusId >= 5) {
                                setLost(true)
                            }
                        }, 2200)
                    }

                    colorLetters()
                }
            }
        }

        window.addEventListener('keydown', handleKeyPress)

        return () => {
            window.removeEventListener('keydown', handleKeyPress)
        }
    }, [word, focusId, solved, lost])

    useEffect(() => {
        if (solved) {
            alert('You solved!')
        }
    }, [solved])

    useEffect(() => {
        if (lost) {
            alert("You lost")
        }
    }, [lost])

    console.log(wordToGuess)

    return (
        <div className='container'>
            <div className='word-grid'>
                {Array.from({ length: 6 }, (_, wordgridI) => (
                    <div key={wordgridI} className='word'>
                        {Array.from({ length: 5 }, (_, wordI) => (
                            <div 
                                className={`word-box word-box-${wordgridI}`} 
                                id={`word-box-${wordgridI}-${wordI}`} 
                                key={wordI}
                            >
                                {word[wordgridI][wordI] ? word[wordgridI][wordI] : ''}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default App