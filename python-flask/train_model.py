"""
PhishGuard AI - Model Training Script
Trains a Machine Learning Classifier for Phishing Email Detection using Scikit-Learn TF-IDF + Classifier.
Exports the trained bundle to 'phishing_model.joblib'.
"""

import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix

# Representative labeled training dataset (Phishing: 1, Ham/Safe: 0)
# In production, substitute or augment with the Kaggle Phishing Email Dataset or Nazario Phishing Corpus.
SAMPLE_DATASET = [
    # --- PHISHING EXAMPLES (Label 1) ---
    ("URGENT: Unauthorized sign-in attempt on your bank account. Verify identity immediately.", 1),
    ("Your PayPal wallet is restricted. Confirm password and OTP within 24 hours to restore access.", 1),
    ("Action Required: Your Office 365 password has expired. Click here to reset your credentials.", 1),
    ("You won $5,000,000 in the International Euro Lottery! Send your SSN and bank details to claim.", 1),
    ("Critical Security Alert: Suspicious transaction detected. Enter your card PIN to dispute.", 1),
    ("IRS Tax Refund Notice: You have an unclaimed tax rebate of $1,420. Download attached form.", 1),
    ("Netflix Account Suspended: Update your credit card payment details immediately to avoid cancellation.", 1),
    ("Amazon Order Confirmation: $899 charged for iPhone 15. If you did not make this order, click here.", 1),
    ("Dear Customer, Your account KYC documents are pending. Verify your mobile number and password.", 1),
    ("Final Notice: Failure to verify account will lead to immediate permanent closure. Click link.", 1),
    ("Bank of America: Unusual debit card activity detected. Confirm your login credentials now.", 1),
    ("Google Account Alert: A device in Russia accessed your Gmail. Change password at this link.", 1),
    ("Exclusive Bitcoin Investment Opportunity: Guaranteed 300% profit in 48 hours. Deposit crypto.", 1),
    ("FedEx Delivery Notification: Your parcel is on hold. Pay $2.99 customs fee via link.", 1),
    ("Dear Beneficiary, Transfer of inheritance funds approved. Reply with full identity details.", 1),
    ("Apple ID Locked: Unauthorized login attempt from Firefox on Windows. Verify your Apple ID.", 1),

    # --- HAM / SAFE EXAMPLES (Label 0) ---
    ("Weekly Team Sprint Planning Meeting scheduled for Thursday at 10:00 AM in Conference Room B.", 0),
    ("Hi Karishma, here is the updated quarterly financial report we reviewed yesterday.", 0),
    ("Google Account Security Checkup: Your account security settings were reviewed. Everything looks good.", 0),
    ("Your Amazon order #112-9842 has shipped and will arrive on Friday. Track package in your app.", 0),
    ("Thanks for your payment of $14.99. Here is your receipt for Spotify Premium.", 0),
    ("GitHub: [karishma/project] New pull request opened by team member: Refactor auth flow.", 0),
    ("Meeting notes from the cybersecurity workshop and slides from today's presentation.", 0),
    ("Your monthly electricity and utility bill is now ready to view on your provider dashboard.", 0),
    ("Hi team, please find attached the revised design wireframes for the mobile dashboard.", 0),
    ("Confirmation of your dental appointment on Monday, November 4th at 2:30 PM.", 0),
    ("Your flight reservation to Bengaluru (6E-512) is confirmed. Check in 24 hours prior to departure.", 0),
    ("Thank you for dining at our restaurant. Here is your digital receipt and feedback survey.", 0),
    ("LinkedIn: You have 3 new connection requests from university alumni.", 0),
    ("Quarterly software engineering newsletter: Best practices for React 19 and Vite performance.", 0),
    ("Google Calendar: Reminder - Team Standup in 15 minutes.", 0),
    ("Your package was delivered to your front door at 3:15 PM.", 0)
]

def train_phishing_detector():
    print("=" * 60)
    print("PhishGuard AI - Training Phishing Detection ML Model")
    print("=" * 60)

    texts = [item[0] for item in SAMPLE_DATASET]
    labels = [item[1] for item in SAMPLE_DATASET]

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.25, random_state=42, stratify=labels
    )

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        lowercase=True,
        stop_words='english',
        max_features=1000
    )

    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # Train Multinomial Naive Bayes classifier (ideal for text spam/phishing)
    classifier = MultinomialNB(alpha=0.1)
    classifier.fit(X_train_vec, y_train)

    y_pred = classifier.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)

    print(f"\nModel Training Complete!")
    print(f"Validation Accuracy: {acc * 100:.2f}%\n")
    print("Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Safe (0)", "Phishing (1)"]))

    # Save model bundle
    output_filename = "phishing_model.joblib"
    joblib.dump({
        'model': classifier,
        'vectorizer': vectorizer,
        'classes': ['SAFE', 'PHISHING']
    }, output_filename)

    print(f"[SUCCESS] Trained model bundle exported to '{output_filename}'")
    print("You can now run 'python app.py' to launch the PhishGuard AI Flask dashboard.")

if __name__ == "__main__":
    train_phishing_detector()
