import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { buildWhatsAppOrderUrl, VALIDATION_LIMITS } from '../lib/validation';

export function ContactPage() {
  const { contactSettings, menuItems, openOrderDrawer } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const quickWhatsAppUrl = buildWhatsAppOrderUrl(
    contactSettings.whatsappNumber,
    menuItems.slice(0, 1).map((item) => ({
      name: item.name,
      quantity: 1,
      priceBhd: item.priceBhd,
      unit: item.unit,
    }))
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanMessage = message.trim();

    if (
      cleanName.length < VALIDATION_LIMITS.contactMessage.nameMin ||
      cleanName.length > VALIDATION_LIMITS.contactMessage.nameMax
    ) {
      setErrorMsg('Please enter your name (2–80 characters).');
      return;
    }

    if (
      cleanEmail.length < VALIDATION_LIMITS.contactMessage.emailMin ||
      cleanEmail.length > VALIDATION_LIMITS.contactMessage.emailMax ||
      !VALIDATION_LIMITS.contactSettings.emailPattern.test(cleanEmail)
    ) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (cleanPhone.length > VALIDATION_LIMITS.contactMessage.phoneMax) {
      setErrorMsg('Phone number is too long (maximum 30 characters).');
      return;
    }

    if (
      cleanMessage.length < VALIDATION_LIMITS.contactMessage.messageMin ||
      cleanMessage.length > VALIDATION_LIMITS.contactMessage.messageMax
    ) {
      setErrorMsg('Please write a message of at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contactMessages'), {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setErrorMsg('Unable to send message right now. Please try WhatsApp or phone.');
      handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#0B0B0D] text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 max-w-3xl">
          <p className="text-xs font-semibold text-[#FF6B00] tracking-wide">
            Contact ZA SNACKS · Bahrain
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
            Get in touch or order via WhatsApp
          </h1>
          <p className="text-base text-neutral-300 leading-relaxed">
            Questions about party platters, daily availability, or pickup times? Reach our team directly.
          </p>
        </div>
      </section>

      {/* Contact Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-7 space-y-6">
              <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
                Direct Contact Information
              </h2>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500">Contact Phone</p>
                    <a
                      href={`tel:${contactSettings.phoneNumber.replace(/\s+/g, '')}`}
                      className="text-base font-semibold text-[#0B0B0D] hover:text-[#FF6B00] transition-colors tabular-nums"
                    >
                      {contactSettings.phoneNumber}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500">WhatsApp Number</p>
                    <a
                      href={quickWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-semibold text-[#0B0B0D] hover:text-[#FF6B00] transition-colors tabular-nums"
                    >
                      {contactSettings.whatsappNumber}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500">Business Email</p>
                    <a
                      href={`mailto:${contactSettings.email}`}
                      className="text-base font-semibold text-[#0B0B0D] hover:text-[#FF6B00] transition-colors break-all"
                    >
                      {contactSettings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500">Location</p>
                    <p className="text-base font-semibold text-[#0B0B0D]">
                      {contactSettings.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500">Opening Hours</p>
                    <p className="text-base font-semibold text-[#0B0B0D]">
                      {contactSettings.openingHours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => openOrderDrawer()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Build WhatsApp Order</span>
                </button>
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0B0B0D] hover:bg-neutral-800 text-white text-sm font-semibold transition-colors"
                >
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-neutral-200 bg-white p-7 sm:p-9">
              <h2 className="font-display text-2xl font-bold text-[#0B0B0D] mb-2">
                Send us a message
              </h2>
              <p className="text-sm text-neutral-600 mb-6">
                Fill out the form below for catering requests, bulk orders, or general inquiries.
              </p>

              {submitted ? (
                <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[#FF6B00]/15 text-[#FF6B00] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0B0B0D]">
                    Message received
                  </h3>
                  <p className="text-sm text-neutral-600 max-w-md mx-auto">
                    Thank you for contacting ZA SNACKS. Our team will respond shortly—or reach us faster on WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 px-4 py-2 rounded-lg bg-[#0B0B0D] text-white text-xs font-semibold cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-neutral-700 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={VALIDATION_LIMITS.contactMessage.nameMax}
                        placeholder="Your name"
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-neutral-700 mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={VALIDATION_LIMITS.contactMessage.emailMax}
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Phone / WhatsApp Number (optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      maxLength={VALIDATION_LIMITS.contactMessage.phoneMax}
                      placeholder="+973 ..."
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={VALIDATION_LIMITS.contactMessage.messageMax}
                      placeholder="Tell us about your order or inquiry..."
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer min-h-[44px]"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
