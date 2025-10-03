import React, { useEffect } from "react";
import { DashboardNav } from "../after-login/dashboard/components/dash-nav";
import FooterPage from "@/components/Footer";
import LandingNav from "../landing-page/components/landing-nav";

function PrivacyPolicy() {

    useEffect(() => {
        document.title = "Privacy Policy - KodeCollab"
    }, [])
    return (

        <div className="w-full min-h-screen mx-auto bg-black text-white ">
            <LandingNav/>
            <div className="pt-9 container space-y-8">   
            <h1 className="text-3xl font-bold mb-4">🕵️ Privacy Policy</h1>
            <p>
                Welcome to <span className="font-semibold">IDE Project</span>! If you’re reading this, you either care about your privacy or just clicked the wrong link. Either way, here’s the tea 🍵.
            </p>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">1. What We Collect (And Why)</h2>
                <ul className="list-disc ml-8 space-y-1">
                    <li>
                        <b>Account Info:</b> Like your email, username, and password (hashed, not in plain text. We’re not monsters).
                    </li>
                    <li>
                        <b>Code Snippets:</b> Yes, we store your code. No, we don’t judge your variable names. (But seriously, stop naming everything <code>foo</code>.)
                    </li>
                    <li>
                        <b>Language Choices:</b> We track which programming languages you use. Because we have to know if you’re a Pythonista, a JavaScript ninja, or a C++ masochist.
                    </li>
                    <li>
                        <b>Usage Data:</b> We log when you run, debug, or rage quit. For “analytics.” And memes.
                    </li>
                    <li>
                        <b>Cookies:</b> Not the chocolate chip kind. Browser cookies help keep you logged in. Sorry, no actual cookies provided.
                    </li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">2. How We Use Your Data</h2>
                <ul className="list-disc ml-8 space-y-1">
                    <li>
                        <b>To Make the IDE Work:</b> Duh. Otherwise, it’s just a blank page.
                    </li>
                    <li>
                        <b>Bug Fixing:</b> If something explodes, we might peek at logs. No, we’re not spying on your 2AM code rants.
                    </li>
                    <li>
                        <b>Personalized Memes:</b> The more you code, the better the memes. That’s just science.
                    </li>
                    <li>
                        <b>Legal Stuff:</b> If the feds come knocking, we’ll comply. But they better have a warrant (and maybe some pizza).
                    </li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">3. Who Can See Your Data?</h2>
                <ul className="list-disc ml-8 space-y-1">
                    <li>
                        <b>You:</b> Obviously.
                    </li>
                    <li>
                        <b>Our Devs:</b> Only when debugging. Pinky promise.
                    </li>
                    <li>
                        <b>Third Parties:</b> We don’t sell your data. Not even for infinite V-Bucks.
                    </li>
                    <li>
                        <b>The NSA:</b> Just kidding. Or are we? 🤔
                    </li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">4. Data Retention</h2>
                <p>
                    We keep your code and account as long as you don’t rage delete it. If you want to disappear like a ninja, hit that <span className="font-mono bg-gray-800 text-white px-1 rounded">Delete Account</span> button. Poof! Gone (after a backup or two, just in case).
                </p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">5. Your Rights</h2>
                <ul className="list-disc ml-8 space-y-1">
                    <li>
                        <b>Access:</b> Want to see your data? Sure, but be ready for cringe old projects.
                    </li>
                    <li>
                        <b>Delete:</b> Nuke your account anytime. We’ll miss you. 😢
                    </li>
                    <li>
                        <b>Complain:</b> Email us. Or send a carrier pigeon.
                    </li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">6. Security</h2>
                <p>
                    We use encryption, firewalls, and at least one very angry cat to guard your data. No system is 100% secure, but we try harder than your last group project partner.
                </p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">7. Changes to This Policy</h2>
                <p>
                    We might update this policy. If we do, we’ll post a meme about it. Or just update this page. Check back if you’re bored.
                </p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mt-6 mb-2">8. Contact</h2>
                <p>
                    Questions? Suggestions? Memes? Email us at <a href="mailto:hello@mudassar.dev" className="text-blue-600 underline">hello@mudassar.dev</a> or DM us on Twitter @IamMudassarH.
                </p>
            </section>
            </div>
            <FooterPage/>
        </div>
    )
};

export default PrivacyPolicy;