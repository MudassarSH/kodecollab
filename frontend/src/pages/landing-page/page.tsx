import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Code2, Terminal, Play, Save, Github, FileCode, Cpu, Layers, ChevronRight } from "lucide-react"
import { CodeEditorDemo } from "./components/code-editor-demo"
import { TerminalDemo } from "./components/terminal-demo"
import { LanguageCard } from "./components/language-card"
import "./components/global.css"
import { useEffect } from "react"
import LandingNav from "./components/landing-nav"


export default function LandingPage() {

    useEffect(() => {
        document.title = "KodeCollab - Ultimate web-based IDE for solutions"
    }, [])
    return (
        <div className="min-h-screen bg-black text-white overflow-hidden">
            <LandingNav />

            <section className="container pt-16 md:pt-24 lg:pt-32 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-full blur-3xl -z-10 opacity-30 animate-pulse"></div>
                <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-l from-pink-600/10 to-purple-600/10 rounded-full blur-2xl -z-10 opacity-40 animate-bounce"></div>

                <div className="flex flex-col items-center text-center space-y-8 pb-8">
                    <div className="inline-block px-3 py-1 rounded-full bg-zinc-800 text-purple-400 text-sm font-medium mb-4">
                        Code Anywhere, Anytime
                    </div>

                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter max-w-3xl bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-500">
                        The Web-Based Code Editor of the Future
                    </h1>

                    <p className="text-zinc-400 text-lg md:text-xl max-w-2xl">
                        Create, edit, and run code in multiple languages directly in your browser. With integrated terminal and
                        cloud storage, coding has never been this seamless.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8">
                            <Link to={"/register"}>
                                Get Started Free
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                            <Link to={"/login"} className="flex items-center">
                                Login <ChevronRight className="ml-2 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            <section className="container py-16">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm overflow-hidden shadow-2xl">
                    <div className="border-b border-zinc-800 p-2 flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-red-500"></div>
                        <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                        <div className="h-3 w-3 rounded-full bg-green-500"></div>
                        <div className="ml-4 text-xs text-zinc-400">main.js - KodeCollab</div>
                    </div>
                    <div className="grid md:grid-cols-5">
                        <div className="border-r border-zinc-800 p-2 hidden md:block">
                            <div className="text-xs text-zinc-500 mb-2">PROJECT FILES</div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-xs text-purple-400 bg-zinc-800/50 p-1 rounded">
                                    <FileCode className="h-3 w-3" />
                                    main.js
                                </div>
                                <div className="flex items-center gap-2 text-xs text-zinc-400 p-1">
                                    <FileCode className="h-3 w-3" />
                                    styles.css
                                </div>
                                <div className="flex items-center gap-2 text-xs text-zinc-400 p-1">
                                    <FileCode className="h-3 w-3" />
                                    index.html
                                </div>
                            </div>
                        </div>
                        <div className="md:col-span-3">
                            <CodeEditorDemo />
                        </div>
                        <div className="border-l border-zinc-800 hidden md:block">
                            <div className="p-2 border-b border-zinc-800 text-xs text-zinc-500">TERMINAL</div>
                            <TerminalDemo />
                        </div>
                    </div>
                </div>
            </section>

            <section id="features" className="container py-16 md:py-24">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features for Developers</h2>
                    <p className="text-zinc-400 max-w-2xl mx-auto">
                        Everything you need to code efficiently in one place, with tools designed for productivity and
                        collaboration.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/10 group">
                        <Terminal className="h-10 w-10 text-purple-500 mb-4 group-hover:animate-pulse" />
                        <h3 className="text-xl font-bold mb-2 group-hover:text-purple-300 transition-colors">
                            Integrated Terminal
                        </h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                            Run commands, execute scripts, and test your code with the built-in terminal.
                        </p>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-green-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/10 group">
                        <Play className="h-10 w-10 text-green-500 mb-4 group-hover:animate-bounce" />
                        <h3 className="text-xl font-bold mb-2 group-hover:text-green-300 transition-colors">
                            Instant Code Execution
                        </h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                            Run your code with a single click and see results immediately in the browser.
                        </p>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-blue-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/10 group">
                        <Save className="h-10 w-10 text-blue-500 mb-4 group-hover:animate-pulse" />
                        <h3 className="text-xl font-bold mb-2 group-hover:text-blue-300 transition-colors">Cloud Saving</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                            Your projects are automatically saved to the cloud and accessible from anywhere.
                        </p>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-white/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-white/10 group">
                        <Github className="h-10 w-10 text-white mb-4 group-hover:animate-spin" />
                        <h3 className="text-xl font-bold mb-2 group-hover:text-white transition-colors">GitHub Integration</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                            Connect to your GitHub repositories and work seamlessly with your existing projects.
                        </p>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/10 group">
                        <Cpu className="h-10 w-10 text-yellow-500 mb-4 group-hover:animate-pulse" />
                        <h3 className="text-xl font-bold mb-2 group-hover:text-yellow-300 transition-colors">Multiple Runtimes</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                            Support for various language runtimes and environments to match your development needs.
                        </p>
                    </div>

                    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-orange-500/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/10 group">
                        <Layers className="h-10 w-10 text-orange-500 mb-4 group-hover:animate-bounce" />
                        <h3 className="text-xl font-bold mb-2 group-hover:text-orange-300 transition-colors">Project Templates</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
                            Start quickly with pre-configured templates for common project types and frameworks.
                        </p>
                    </div>
                </div>
            </section>

            {/* Languages Section */}
            <section id="languages" className="container py-16 md:py-24 relative overflow-hidden">
                <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl -z-10 opacity-20 animate-pulse"></div>
                <div className="absolute top-0 left-1/4 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-2xl -z-10 opacity-30 animate-bounce"></div>

                {/* Famous Programming Memes as Floating Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {/* JavaScript Memes */}
                    <div className="absolute top-20 left-10 text-yellow-500/30 font-mono text-xs animate-float">
                        {`// JavaScript
                        [] + [] = ""
                        [] + {} = "[object Object]"
                        {} + [] = 0 🤯`}
                    </div>

                    <div className="absolute top-60 right-20 text-yellow-400/25 font-mono text-xs animate-float-delayed">
                        {`// The classic
                            if (x == true) {
                            // This might not work 😅
                            }
                            // Use === instead!`}
                    </div>

                    {/* Python Memes */}
                    <div className="absolute top-40 left-1/4 text-blue-400/30 font-mono text-xs animate-float">
                        {`# Python
                            import antigravity
                            # Yes, this is real! 🚀`}
                    </div>

                    <div className="absolute bottom-60 right-1/4 text-blue-500/25 font-mono text-xs animate-float-delayed">
                        {`# Python Zen
                        import this
                        # Beautiful is better than ugly`}
                    </div>

                    {/* Java Memes */}
                    <div className="absolute top-80 right-10 text-orange-400/30 font-mono text-xs animate-float">
                        {`// Java
                            public class HelloWorldFactoryFactory {
                            public static HelloWorldFactory 
                                createFactory() {
                                return new HelloWorldFactory();
                            }
                            } // Enterprise level! 😎`}
                    </div>

                    {/* C++ Memes */}
                    <div className="absolute bottom-40 left-20 text-purple-400/30 font-mono text-xs animate-float-delayed">
                        {`// C++
                            int* ptr = new int(42);
                            // Don't forget delete ptr;
                            // Or your memory will cry 😢`}
                    </div>

                    {/* CSS Memes */}
                    <div className="absolute top-32 right-1/3 text-pink-400/25 font-mono text-xs animate-float">
                        {`/* CSS - The eternal struggle */
                            .center {
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            }
                            /* Finally! 🎉 */`}
                    </div>

                    {/* PHP Memes */}
                    <div className="absolute bottom-80 left-1/3 text-indigo-400/30 font-mono text-xs animate-float-delayed">
                        {`<?php
                            // PHP Magic
                            $a = "1";
                            $b = 1;
                            var_dump($a == $b); // true
                            var_dump($a === $b); // false
                            // Make it make sense! 🤔`}
                    </div>

                    {/* General Programming Memes */}
                    <div className="absolute top-96 left-1/2 text-green-400/25 font-mono text-xs animate-float">
                        {`// Universal truth
                            console.log("It works on my machine! 🤷‍♂️");`}
                    </div>

                    <div className="absolute bottom-20 right-1/2 text-cyan-400/30 font-mono text-xs animate-float-delayed">
                        {`// The classic interview question
                            for (let i = 1; i <= 100; i++) {
                            if (i % 15 === 0) console.log("FizzBuzz");
                            else if (i % 3 === 0) console.log("Fizz");
                            else if (i % 5 === 0) console.log("Buzz");
                            else console.log(i);
                            }`}
                    </div>

                    {/* HTML Memes */}
                    <div className="absolute top-72 left-16 text-red-400/25 font-mono text-xs animate-float">
                        {`<!-- HTML Soup -->
                            <div>
                            <div>
                                <div>
                                <div>
                                    <p>Hello World!</p>
                                </div>
                                </div>
                            </div>
                            </div>
                            <!-- Divception! 🤯 -->`}
                    </div>

                    {/* Git Memes */}
                    <div className="absolute bottom-32 left-1/6 text-zinc-400/30 font-mono text-xs animate-float-delayed">
                        {`git commit -m "fix bug"
                            git commit -m "actually fix bug"
                            git commit -m "fix bug for real this time"
                            git commit -m "I hate everything 😤"`}
                    </div>

                    {/* React Memes */}
                    <div className="absolute top-16 left-2/3 text-cyan-400/25 font-mono text-xs animate-float">
                        {`// React developers
                        const [isLoading, setIsLoading] = useState(false);
                        const [isLoadingLoading, setIsLoadingLoading] = useState(false);
                        // useState all the things! 🔄`}
                    </div>

                    {/* SQL Memes */}
                    <div className="absolute bottom-96 right-16 text-yellow-500/30 font-mono text-xs animate-float-delayed">
                        {`-- SQL
                        DROP TABLE students;
                        -- Oh no! Wrong window! 😱
                        -- Always backup first...`}
                    </div>
                </div>

                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-200 to-blue-200">
                        Code in Any Language
                    </h2>
                    <p className="text-zinc-400 max-w-2xl mx-auto">
                        Support for all major programming languages with syntax highlighting, autocompletion, and language-specific
                        tools. (Memes included! 😄)
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <LanguageCard
                        name="JavaScript"
                        color="text-yellow-400"
                        bg="bg-yellow-900/20"
                        hoverBg="hover:bg-yellow-900/40"
                        borderColor="hover:border-yellow-400/50"
                        code={`// JavaScript
                                function fibonacci(n) {
                                if (n <= 1) return n;
                                return fibonacci(n-1) + fibonacci(n-2);
                                }

                                console.log(fibonacci(10));`}
                    />
                    <LanguageCard
                        name="Python"
                        color="text-blue-400"
                        bg="bg-blue-900/20"
                        hoverBg="hover:bg-blue-900/40"
                        borderColor="hover:border-blue-400/50"
                        code={`# Python
                                def fibonacci(n):
                                    if n <= 1:
                                        return n
                                    return fibonacci(n-1) + fibonacci(n-2)

                                print(fibonacci(10))`}
                    />
                    <LanguageCard
                        name="Java"
                        color="text-orange-400"
                        bg="bg-orange-900/20"
                        hoverBg="hover:bg-orange-900/40"
                        borderColor="hover:border-orange-400/50"
                        code={`// Java
                                    public class Fibonacci {
                                        public static int fib(int n) {
                                            if (n <= 1) return n;
                                            return fib(n-1) + fib(n-2);
                                        }
                                        
                                        public static void main(String[] args) {
                                            System.out.println(fib(10));
                                        }
                                    }`}
                    />
                    <LanguageCard
                        name="C/C++"
                        color="text-purple-400"
                        bg="bg-purple-900/20"
                        hoverBg="hover:bg-purple-900/40"
                        borderColor="hover:border-purple-400/50"
                        code={`// C++
                                #include <iostream>
                                using namespace std;

                                int fibonacci(int n) {
                                    if (n <= 1) return n;
                                    return fibonacci(n-1) + fibonacci(n-2);
                                }

                                int main() {
                                    cout << fibonacci(10) << endl;
                                    return 0;
                                }`}
                    />
                    <LanguageCard
                        name="Ruby"
                        color="text-red-400"
                        bg="bg-red-900/20"
                        hoverBg="hover:bg-red-900/40"
                        borderColor="hover:border-red-400/50"
                        code={`# Ruby
                                def fibonacci(n)
                                return n if n <= 1
                                fibonacci(n-1) + fibonacci(n-2)
                                end

                                puts fibonacci(10)`}
                    />
                    <LanguageCard
                        name="Go"
                        color="text-cyan-400"
                        bg="bg-cyan-900/20"
                        hoverBg="hover:bg-cyan-900/40"
                        borderColor="hover:border-cyan-400/50"
                        code={`// Go
                                    package main

                                    import "fmt"

                                    func fibonacci(n int) int {
                                        if n <= 1 {
                                            return n
                                        }
                                        return fibonacci(n-1) + fibonacci(n-2)
                                    }

                                    func main() {
                                        fmt.Println(fibonacci(10))
                                    }`}
                    />
                    <LanguageCard
                        name="PHP"
                        color="text-indigo-400"
                        bg="bg-indigo-900/20"
                        hoverBg="hover:bg-indigo-900/40"
                        borderColor="hover:border-indigo-400/50"
                        code={`<?php
                                // PHP
                                function fibonacci($n) {
                                    if ($n <= 1) return $n;
                                    return fibonacci($n-1) + fibonacci($n-2);
                                }

                                echo fibonacci(10);
                                ?>`}
                    />
                    <LanguageCard
                        name="Rust"
                        color="text-orange-400"
                        bg="bg-orange-900/20"
                        hoverBg="hover:bg-orange-900/40"
                        borderColor="hover:border-orange-400/50"
                        code={`// Rust
                                fn fibonacci(n: u32) -> u32 {
                                    match n {
                                        0 | 1 => n,
                                        _ => fibonacci(n - 1) + fibonacci(n - 2),
                                    }
                                }

                                fn main() {
                                    println!("{}", fibonacci(10));
                                }`}
                    />
                    <LanguageCard
                        name="TypeScript"
                        color="text-blue-400"
                        bg="bg-blue-900/20"
                        hoverBg="hover:bg-blue-900/40"
                        borderColor="hover:border-blue-400/50"
                        code={`// TypeScript
                                function fibonacci(n: number): number {
                                if (n <= 1) return n;
                                return fibonacci(n-1) + fibonacci(n-2);
                                }

                                console.log(fibonacci(10));`}
                    />
                    <LanguageCard
                        name="Swift"
                        color="text-orange-400"
                        bg="bg-orange-900/20"
                        hoverBg="hover:bg-orange-900/40"
                        borderColor="hover:border-orange-400/50"
                        code={`// Swift
                                func fibonacci(_ n: Int) -> Int {
                                    if n <= 1 { return n }
                                    return fibonacci(n-1) + fibonacci(n-2)
                                }

                                print(fibonacci(10))`}
                    />
                    <LanguageCard
                        name="Kotlin"
                        color="text-purple-400"
                        bg="bg-purple-900/20"
                        hoverBg="hover:bg-purple-900/40"
                        borderColor="hover:border-purple-400/50"
                        code={`// Kotlin
                                fun fibonacci(n: Int): Int {
                                    return if (n <= 1) n 
                                    else fibonacci(n-1) + fibonacci(n-2)
                                }

                                fun main() {
                                    println(fibonacci(10))
                                }`}
                    />
                    <LanguageCard
                        name="HTML/CSS"
                        color="text-pink-400"
                        bg="bg-pink-900/20"
                        hoverBg="hover:bg-pink-900/40"
                        borderColor="hover:border-pink-400/50"
                        code={`<!-- HTML/CSS -->
                                <!DOCTYPE html>
                                <html>
                                <head>
                                <style>
                                    .fibonacci { 
                                    color: #ff6b9d; 
                                    animation: pulse 2s infinite;
                                    }
                                </style>
                                </head>
                                <body>
                                <div class="fibonacci">Fibonacci: 55</div>
                                </body>
                                </html>`}
                    />
                </div>
            </section>

            {/* CTA Section */}
            <section className="container py-16 md:py-24">
                <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-2xl p-8 md:p-12 border border-zinc-800 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Coding?</h2>
                    <p className="text-zinc-300 max-w-2xl mx-auto mb-8">
                        Join thousands of developers who are already using KodeCollab to build amazing projects. No downloads, no
                        setup, just instant coding.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8">
                            Sign Up Free
                        </Button>
                        <Button size="lg" variant="outline" className="border-zinc-500 text-zinc-300 hover:bg-zinc-800">
                            Explore Features
                        </Button>
                    </div>
                    <div className="mt-6 text-zinc-400 text-sm">No credit card required • Free plan available</div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="container py-16">
                <div className="grid md:grid-cols-3 gap-6">
                    {[
                        {
                            quote:
                                "KodeCollab has completely changed how I work. Being able to code from any device without setup is a game-changer.",
                            author: "Sarah Johnson",
                            role: "Frontend Developer",
                        },
                        {
                            quote:
                                "The integrated terminal and multi-language support make this the only coding environment I need for most projects.",
                            author: "Michael Chen",
                            role: "Full Stack Engineer",
                        },
                        {
                            quote:
                                "I use KodeCollab to teach my students programming. The instant setup and collaboration features are perfect for education.",
                            author: "Dr. Lisa Patel",
                            role: "Computer Science Professor",
                        },
                    ].map((testimonial, i) => (
                        <div key={i} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                            <div className="text-zinc-300 mb-4">{testimonial.quote}</div>
                            <div className="font-medium">{testimonial.author}</div>
                            <div className="text-zinc-500 text-sm">{testimonial.role}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-zinc-800 py-12 mt-12">
                <div className="container">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Code2 className="h-5 w-5 text-purple-500" />
                                <span className="font-bold">KodeCollab</span>
                            </div>
                            <p className="text-zinc-400 text-sm">
                                The modern web-based code editor for developers of all skill levels.
                            </p>
                        </div>

                        <div>
                            <h3 className="font-medium mb-3">Product</h3>
                            <ul className="space-y-2 text-sm text-zinc-400">
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Features
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Pricing
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Templates
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Integrations
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-medium mb-3">Resources</h3>
                            <ul className="space-y-2 text-sm text-zinc-400">
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Documentation
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Tutorials
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Blog
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Community
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-medium mb-3">Company</h3>
                            <ul className="space-y-2 text-sm text-zinc-400">
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        About
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Careers
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Contact
                                    </Link>
                                </li>
                                <li>
                                    <Link to="#" className="hover:text-white transition-colors">
                                        Legal
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-zinc-800 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center">
                        <div className="text-zinc-500 text-sm">© {new Date().getFullYear()} KodeCollab. All rights reserved.</div>
                        <div className="flex gap-4 mt-4 md:mt-0">
                            <Link to="#" className="text-zinc-400 hover:text-white transition-colors">
                                <span className="sr-only">
                                    Twitter
                                </span>
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                                </svg>
                            </Link>
                            <Link to="https://github.com/MudassarSH" target="_blank" className="text-zinc-400 hover:text-white transition-colors">
                                <span className="sr-only">GitHub</span>
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        fillRule="evenodd"
                                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.696 1.53 1.186 2.583 1.186.348 0.534-.013 1.034-.013 1.877 0-.687.258-1.384.682-1.857-2.252-.452-3.094-1.107-3.094-3.056 0-.672.241-1.226.647-1.658-.026-.429-.267-2.042.533-4.257 0 0 .439-.14.92.328a5.458 5.458 0 014.967 2.301A5.458 5.458 0 018.092.328c.481-.468.92-.328.92-.328.8 2.215.554 3.829.533 4.257.406.432.647.987.647 1.658 0 1.95-.84 2.604-3.094 3.056.426.431.682 1.101.682 1.851 0 1.639-.013 2.97-.013 3.63 0 .266.188.574.688.483C19.135 20.192 22 16.425 22 12.017 22 6.484 17.522 2 12 2z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}