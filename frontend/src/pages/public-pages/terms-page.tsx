import React from 'react'

const TermsAndConditionPage = () => {
  return (
    <section className="w-full min-h-screen mx-auto px-4 py-10 bg-black text-white rounded-lg shadow-md mt-10 mb-16">
    <h1 className="text-3xl font-bold text-white mb-6">Terms &amp; Conditions</h1>
    <p className="mb-8 text-white">
      Welcome to <span className="font-semibold">IDE Project</span>. Please read these Terms &amp; Conditions ("Terms", "Terms &amp; Conditions") carefully before using our website or services.
    </p>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">1. Acceptance of Terms</h2>
    <p className="mb-5 text-white">
      By accessing or using our service, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service.
    </p>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">2. Accounts</h2>
    <p className="mb-5 text-white">
      When you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.
    </p>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">3. Use of the Service</h2>
    <ul className="list-disc ml-8 mb-5 text-white space-y-2">
      <li>You must be at least 18 years old to use this service.</li>
      <li>You agree not to use the service for any unlawful or prohibited purpose.</li>
      <li>We reserve the right to refuse service to anyone for any reason at any time.</li>
    </ul>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">4. Intellectual Property</h2>
    <p className="mb-5 text-white">
      The service and its original content, features, and functionality are and will remain the exclusive property of <span className="font-semibold">IDE Project</span> and its licensors.
    </p>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">5. Termination</h2>
    <p className="mb-5 text-white">
      We may terminate or suspend access to our service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
    </p>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">6. Changes to Terms</h2>
    <p className="mb-5 text-white">
      We reserve the right, at our sole discretion, to modify or replace these Terms at any time. What constitutes a material change will be determined at our sole discretion.
    </p>

    <h2 className="text-xl font-semibold text-white mb-3 mt-8">7. Contact Us</h2>
    <p className="mb-5 text-white">
      If you have any questions about these Terms, please contact us at <a href="mailto:hello@mudassar.dev" className="text-blue-600 hover:underline">hello@mudassar.dev</a>.
    </p>

    <div className="border-t pt-6 mt-8 text-sm text-gray-400">
      &copy; 2025 Mudassar. All rights reserved.
    </div>
  </section>
  )
}

export default TermsAndConditionPage
